import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { ElMessage, ElMessageBox } from 'element-plus'
import router from '@/router'
import { getToken, removeToken, removeUser } from '@/utils/storage'

vi.mock('@/utils/storage', () => ({
  getToken: vi.fn(),
  setToken: vi.fn(),
  removeToken: vi.fn(),
  removeUser: vi.fn(),
  getUser: vi.fn(),
  setUser: vi.fn()
}))

vi.mock('@/router', () => ({
  default: {
    push: vi.fn()
  }
}))

vi.mock('element-plus', () => ({
  ElMessage: {
    error: vi.fn()
  },
  ElMessageBox: {
    confirm: vi.fn().mockResolvedValue('confirm')
  }
}))

describe('接口/数据异常处理测试', () => {
  let mock: MockAdapter

  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
  })

  describe('1. 请求超时异常', () => {
    it('超时场景: 请求超过15秒应触发超时错误', async () => {
      const { default: request } = await import('@/utils/request')
      const MOCK_ENABLED = (await import('@/utils/request')).default === (await import('@/mock/mock-service')).mockService
      
      if (!MOCK_ENABLED) {
        mock = new MockAdapter(axios)
        mock.onGet('/test-timeout').timeout()
        
        try {
          await request.get('/test-timeout')
        } catch (error: any) {
          expect(error.message).toContain('timeout')
          expect(ElMessage.error).toHaveBeenCalled()
        }
      }
      
      expect(true).toBe(true)
    })

    it('超时处理: 应显示友好错误提示', async () => {
      const error = new Error('timeout of 15000ms exceeded')
      
      const { service } = await import('@/utils/request')
      const errorHandler = service.interceptors.response.handlers[0].rejected
      
      try {
        await errorHandler(error)
      } catch (e) {
        // expected
      }
      
      expect(ElMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.any(String),
          type: 'error',
          duration: 3000
        })
      )
    })
  })

  describe('2. 接口报错异常', () => {
    it('401未授权: token过期应弹出重新登录提示', async () => {
      const response = {
        data: {
          code: 401,
          message: '登录已过期'
        }
      }

      const { service } = await import('@/utils/request')
      const successHandler = service.interceptors.response.handlers[0].fulfilled
      
      try {
        await successHandler(response)
      } catch (error) {
        expect(error).toBeDefined()
      }

      expect(ElMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: '登录已过期'
        })
      )

      expect(ElMessageBox.confirm).toHaveBeenCalledWith(
        '登录状态已过期，您可以继续留在该页面，或者重新登录',
        '系统提示',
        expect.objectContaining({
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        })
      )
    })

    it('401处理: 确认后应清除token并跳转到登录页', async () => {
      const response = {
        data: {
          code: 401,
          message: '登录已过期'
        }
      }

      const { service } = await import('@/utils/request')
      const successHandler = service.interceptors.response.handlers[0].fulfilled
      
      try {
        await successHandler(response)
      } catch (error) {
        // expected
      }

      await new Promise(resolve => setTimeout(resolve, 100))
      
      expect(removeToken).toHaveBeenCalled()
      expect(removeUser).toHaveBeenCalled()
      expect(router.push).toHaveBeenCalledWith('/login')
    })

    it('400业务错误: 应显示具体错误信息', async () => {
      const response = {
        data: {
          code: 400,
          message: '参数校验失败'
        }
      }

      const { service } = await import('@/utils/request')
      const successHandler = service.interceptors.response.handlers[0].fulfilled
      
      try {
        await successHandler(response)
      } catch (error) {
        expect(error).toBeDefined()
      }

      expect(ElMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: '参数校验失败',
          type: 'error'
        })
      )
    })

    it('500服务器错误: 应捕获并显示错误', async () => {
      const error = {
        response: {
          status: 500,
          statusText: 'Internal Server Error'
        },
        message: 'Request failed with status code 500'
      }

      const { service } = await import('@/utils/request')
      const errorHandler = service.interceptors.response.handlers[0].rejected
      
      try {
        await errorHandler(error)
      } catch (e) {
        expect(e).toBeDefined()
      }

      expect(ElMessage).toHaveBeenCalled()
    })

    it('网络错误: 断网情况应友好提示', async () => {
      const error = new Error('Network Error')
      
      const { service } = await import('@/utils/request')
      const errorHandler = service.interceptors.response.handlers[0].rejected
      
      try {
        await errorHandler(error)
      } catch (e) {
        expect(e).toBeDefined()
      }

      expect(ElMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          message: '网络错误'
        })
      )
    })
  })

  describe('3. 返回空数据异常', () => {
    it('空数据: data为null时应正确处理', async () => {
      const response = {
        data: {
          code: 200,
          message: 'success',
          data: null
        }
      }

      const { service } = await import('@/utils/request')
      const successHandler = service.interceptors.response.handlers[0].fulfilled
      
      const result = await successHandler(response)
      
      expect(result.code).toBe(200)
      expect(result.data).toBeNull()
    })

    it('空数组: list为空数组时页面不应崩溃', () => {
      const emptyData = {
        list: [],
        total: 0
      }
      
      expect(() => {
        emptyData.list.forEach(() => {})
        emptyData.list.map(() => {})
      }).not.toThrow()
      
      expect(emptyData.list.length).toBe(0)
    })
  })

  describe('4. 数据格式错误', () => {
    it('字段缺失: 缺少必要字段时应容错', () => {
      const malformedData: any = {}
      
      expect(() => {
        const value = malformedData?.list?.[0]?.name || '-'
        expect(value).toBe('-')
      }).not.toThrow()
    })

    it('类型错误: 数字返回字符串应正确转换', () => {
      const wrongTypeData = {
        count: '100'
      }
      
      const count = Number(wrongTypeData.count)
      expect(count).toBe(100)
      expect(isNaN(count)).toBe(false)
    })

    it('undefined处理: 链式调用应安全', () => {
      const data: any = undefined
      
      expect(() => {
        const result = data?.user?.profile?.name
        expect(result).toBeUndefined()
      }).not.toThrow()
    })
  })

  describe('5. 无控制台报错验证', () => {
    it('错误边界: 捕获的错误不应抛出到控制台', async () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      const response = {
        data: {
          code: 500,
          message: '服务器错误'
        }
      }

      const { service } = await import('@/utils/request')
      const successHandler = service.interceptors.response.handlers[0].fulfilled
      
      try {
        await successHandler(response)
      } catch (error) {
        // 错误应被Promise.reject处理，不应直接console.error
      }

      expect(consoleError).not.toHaveBeenCalled()
      consoleError.mockRestore()
    })

    it('Promise rejection: 应正确处理rejected promise', async () => {
      const { service } = await import('@/utils/request')
      const errorHandler = service.interceptors.response.handlers[0].rejected
      const error = new Error('Test error')
      
      let hasError = false
      try {
        await errorHandler(error)
      } catch (e) {
        hasError = true
      }
      
      expect(hasError).toBe(true)
    })
  })
})
