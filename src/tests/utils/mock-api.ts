import { vi } from 'vitest'
import type { MockResponse } from './test-helpers'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

interface MockConfig {
  delay?: number
  shouldFail?: boolean
  errorCode?: number
  errorMessage?: string
  returnEmptyData?: boolean
  returnInvalidFormat?: boolean
  timeout?: boolean
}

const defaultConfig: MockConfig = {
  delay: 0,
  shouldFail: false,
  errorCode: 500,
  errorMessage: '服务器错误',
  returnEmptyData: false,
  returnInvalidFormat: false,
  timeout: false
}

export class MockApiService {
  private config: MockConfig = { ...defaultConfig }
  private callHistory: Array<{ url: string; method: string; data?: any }> = []

  setConfig(config: Partial<MockConfig>) {
    this.config = { ...this.config, ...config }
    return this
  }

  reset() {
    this.config = { ...defaultConfig }
    this.callHistory = []
  }

  getCallHistory() {
    return [...this.callHistory]
  }

  private async simulateDelay() {
    if (this.config.delay && this.config.delay > 0) {
      await new Promise(resolve => setTimeout(resolve, this.config.delay))
    }
  }

  private buildResponse(data: any): MockResponse {
    if (this.config.timeout) {
      throw new Error('timeout of 15000ms exceeded')
    }

    if (this.config.shouldFail) {
      return {
        code: this.config.errorCode || 500,
        message: this.config.errorMessage || '请求失败',
        data: null
      }
    }

    if (this.config.returnEmptyData) {
      return {
        code: 200,
        message: 'success',
        data: null
      }
    }

    if (this.config.returnInvalidFormat) {
      return {
        code: 200,
        message: 'success',
        data: 'invalid_format_string_instead_of_object'
      } as any
    }

    return {
      code: 200,
      message: 'success',
      data
    }
  }

  async request(url: string, method: HttpMethod, data?: any, params?: any): Promise<MockResponse> {
    this.callHistory.push({ url, method, data, ...params && { params } })
    await this.simulateDelay()
    return this.buildResponse(data)
  }

  get(url: string, params?: any) {
    return this.request(url, 'GET', undefined, params)
  }

  post(url: string, data?: any) {
    return this.request(url, 'POST', data)
  }

  put(url: string, data?: any) {
    return this.request(url, 'PUT', data)
  }

  delete(url: string) {
    return this.request(url, 'DELETE')
  }
}

export const mockApiService = new MockApiService()

export const mockUserList = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  username: `user${i + 1}`,
  nickname: `用户${i + 1}`,
  email: `user${i + 1}@example.com`,
  phone: `1380000${String(i + 1).padStart(4, '0')}`,
  status: i % 3 === 0 ? 0 : 1,
  createTime: new Date().toISOString()
}))

export const mockUserInfo = {
  id: 1,
  username: 'admin',
  nickname: '超级管理员',
  avatar: '',
  roles: ['admin'],
  permissions: ['*']
}

export const mockLoginResponse = {
  token: 'mock-token-12345',
  userInfo: mockUserInfo
}
