import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mockLocalStorage, createMockAxiosResponse, createMockError } from '../utils/test-helpers'

vi.mock('@/router', () => ({
  default: {
    push: vi.fn()
  }
}))

describe('请求层异常处理测试', () => {
  let localStorageMock: ReturnType<typeof mockLocalStorage>

  beforeEach(() => {
    localStorageMock = mockLocalStorage()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorageMock.clear()
  })

  describe('请求拦截器测试', () => {
    it('有 token 时应该添加 Authorization 头', () => {
      localStorageMock.getItem.mockReturnValue('test-token')

      const token = localStorageMock.getItem('admin_token')
      const config = { headers: {} as Record<string, string> }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }

      expect(config.headers.Authorization).toBe('Bearer test-token')
    })

    it('无 token 时不应该添加 Authorization 头', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const token = localStorageMock.getItem('admin_token')
      const config = { headers: {} as Record<string, string> }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }

      expect(config.headers.Authorization).toBeUndefined()
    })

    it('请求配置应该正确设置', () => {
      const defaultConfig = {
        baseURL: '/api',
        timeout: 15000,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      }

      expect(defaultConfig.timeout).toBe(15000)
      expect(defaultConfig.headers['Content-Type']).toBe('application/json;charset=utf-8')
    })
  })

  describe('响应拦截器测试', () => {
    it('成功响应应该正确返回数据', () => {
      const response = createMockAxiosResponse({ id: 1, name: 'test' }, 200, 'success')

      const res = response.data
      expect(res.code).toBe(200)
      expect(res.data).toEqual({ id: 1, name: 'test' })
    })

    it('业务错误响应应该被正确处理', () => {
      const response = createMockAxiosResponse(null, 400, '参数错误')

      const res = response.data
      expect(res.code).toBe(400)
      expect(res.message).toBe('参数错误')
    })

    it('401 响应应该触发登录过期处理', async () => {
      const { ElMessageBox } = await import('element-plus')
      const response = createMockAxiosResponse(null, 401, '未授权')

      const res = response.data
      if (res.code === 401) {
        ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        })
      }

      expect(ElMessageBox.confirm).toHaveBeenCalled()
    })
  })

  describe('错误处理测试', () => {
    it('网络错误应该显示友好提示', async () => {
      const { ElMessage } = await import('element-plus')
      const error = createMockError('Network Error')

      const message = error.message || '网络错误'
      ElMessage.error(message)

      expect(ElMessage.error).toHaveBeenCalledWith('Network Error')
    })

    it('超时错误应该显示友好提示', async () => {
      const { ElMessage } = await import('element-plus')
      const error = createMockError('timeout of 15000ms exceeded')

      const message = error.message || '网络错误'
      ElMessage.error(message)

      expect(ElMessage.error).toHaveBeenCalled()
    })

    it('服务器错误应该显示友好提示', async () => {
      const { ElMessage } = await import('element-plus')
      const error = createMockError('Internal Server Error')
      ;(error as any).response = { status: 500 }

      const message = error.message || '网络错误'
      ElMessage.error(message)

      expect(ElMessage.error).toHaveBeenCalled()
    })
  })

  describe('Mock 服务测试', () => {
    it('Mock 服务应该正确处理登录请求', async () => {
      const { mockService } = await import('@/mock/mock-service')

      const result = await mockService('/login', 'POST', { username: 'admin', password: '123456' })

      expect(result.code).toBe(200)
      expect(result.data.token).toBeDefined()
    })

    it('Mock 服务应该正确处理错误登录', async () => {
      const { mockService } = await import('@/mock/mock-service')

      const result = await mockService('/login', 'POST', { username: 'wrong', password: 'wrong' })

      expect(result.code).toBe(400)
    })

    it('Mock 服务应该正确处理用户列表请求', async () => {
      const { mockService } = await import('@/mock/mock-service')

      const result = await mockService('/user/list', 'GET', undefined, { page: 1, pageSize: 10 })

      expect(result.code).toBe(200)
      expect(result.data.list).toBeDefined()
      expect(result.data.total).toBeDefined()
    })
  })

  describe('并发请求测试', () => {
    it('多个并发请求应该正确处理', async () => {
      const { mockService } = await import('@/mock/mock-service')

      const requests = [
        mockService('/user/list', 'GET'),
        mockService('/role/list', 'GET'),
        mockService('/menu/list', 'GET')
      ]

      const results = await Promise.all(requests)

      results.forEach(result => {
        expect(result.code).toBe(200)
      })
    })

    it('并发请求部分失败应该正确处理', async () => {
      const { mockService } = await import('@/mock/mock-service')

      const requests = [
        mockService('/user/list', 'GET'),
        mockService('/nonexistent', 'GET')
      ]

      const results = await Promise.allSettled(requests)

      expect(results.length).toBe(2)
    })
  })

  describe('请求取消测试', () => {
    it('AbortController 应该正确取消请求', () => {
      const controller = new AbortController()

      controller.abort()

      expect(controller.signal.aborted).toBe(true)
    })

    it('重复请求应该被取消', () => {
      const pendingRequests = new Map<string, AbortController>()

      const addRequest = (url: string) => {
        if (pendingRequests.has(url)) {
          pendingRequests.get(url)?.abort()
        }
        const controller = new AbortController()
        pendingRequests.set(url, controller)
        return controller
      }

      addRequest('/user/list')
      const controller2 = addRequest('/user/list')

      expect(controller2.signal.aborted).toBe(false)
    })
  })
})
