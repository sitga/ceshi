/**
 * 异常场景模拟工具
 * 用于模拟各种异常情况和边界条件
 */

import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

// 模拟请求超时
export const mockTimeoutError = (): AxiosError => {
  const error = new Error('timeout of 15000ms exceeded') as AxiosError
  error.code = 'ECONNABORTED'
  error.name = 'AxiosError'
  return error
}

// 模拟网络错误
export const mockNetworkError = (): AxiosError => {
  const error = new Error('Network Error') as AxiosError
  error.code = 'ERR_NETWORK'
  error.name = 'AxiosError'
  return error
}

// 模拟HTTP错误响应
export const mockHttpError = (status: number, message: string): AxiosError => {
  const error = new Error(`Request failed with status code ${status}`) as AxiosError
  error.response = {
    status,
    statusText: message,
    data: { message },
    headers: {},
    config: {} as InternalAxiosRequestConfig
  } as AxiosResponse
  return error
}

// 模拟业务错误响应
export const mockBusinessError = (code: number, message: string) => {
  return {
    code,
    message,
    data: null
  }
}

// 模拟空数据响应
export const mockEmptyDataResponse = () => {
  return {
    code: 200,
    message: 'success',
    data: null
  }
}

// 模拟格式错误的数据
export const mockMalformedDataResponse = () => {
  return {
    code: 200,
    message: 'success',
    data: undefined
  }
}

// 模拟损坏的JSON数据
export const mockCorruptedJsonResponse = () => {
  return 'invalid json { broken'
}

// 模拟超大响应数据
export const mockOversizedResponse = () => {
  return {
    code: 200,
    message: 'success',
    data: Array(100000).fill({ id: 1, name: 'test' })
  }
}

// 模拟SQL注入攻击
export const mockSqlInjection = () => {
  return {
    username: "admin' OR '1'='1",
    password: "' OR '1'='1' --"
  }
}

// 模拟XSS攻击
export const mockXssAttack = () => {
  return {
    content: '<script>alert("xss")</script>',
    name: '<img src=x onerror=alert(1)>',
    description: 'javascript:alert(1)'
  }
}

// 模拟路径遍历攻击
export const mockPathTraversal = () => {
  return {
    file: '../../../etc/passwd',
    path: '..\\..\\windows\\system32\\config\\sam'
  }
}

// 模拟无效Token
export const mockInvalidToken = () => {
  return 'invalid_token_' + Date.now()
}

// 模拟过期Token
export const mockExpiredToken = () => {
  return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE1MDAwMDAwMDB9.invalid'
}

// 模拟损坏的本地存储数据
export const mockCorruptedStorage = () => {
  return {
    token: 'corrupted{token}data',
    user: 'not-valid-json',
    settings: undefined
  }
}

// 模拟并发请求
export const mockConcurrentRequests = (count: number) => {
  return Array(count).fill(null).map((_, i) => ({
    id: i,
    url: `/api/test/${i}`,
    timestamp: Date.now()
  }))
}

// 模拟慢速响应
export const mockSlowResponse = (delayMs: number) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: { delayed: true }
      })
    }, delayMs)
  })
}
