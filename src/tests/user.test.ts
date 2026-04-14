import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import * as userApi from '@/api/user'
import request from '@/utils/request'

vi.mock('@/utils/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

describe('用户API测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('TC-API-001: 登录API', () => {
    it('应正确调用登录接口', async () => {
      const mockResponse = {
        token: 'mock-token',
        userInfo: { id: 1, username: 'admin' }
      }
      vi.mocked(request.post).mockResolvedValue(mockResponse)
      
      const result = await userApi.login({ username: 'admin', password: '123456' })
      
      expect(request.post).toHaveBeenCalledWith('/login', { username: 'admin', password: '123456' })
      expect(result).toEqual(mockResponse)
    })
  })

  describe('TC-API-002: 获取用户信息API', () => {
    it('应正确调用获取用户信息接口', async () => {
      const mockResponse = { id: 1, username: 'admin', nickname: '管理员' }
      vi.mocked(request.get).mockResolvedValue(mockResponse)
      
      const result = await userApi.getUserInfo()
      
      expect(request.get).toHaveBeenCalledWith('/user/info')
      expect(result).toEqual(mockResponse)
    })
  })

  describe('TC-API-003: 获取用户列表API', () => {
    it('应正确调用获取用户列表接口', async () => {
      const mockResponse = {
        list: [{ id: 1, username: 'user1' }],
        total: 1,
        page: 1,
        pageSize: 10
      }
      vi.mocked(request.get).mockResolvedValue(mockResponse)
      
      const result = await userApi.getUserList({ page: 1, pageSize: 10, keyword: 'test' })
      
      expect(request.get).toHaveBeenCalledWith('/user/list', { params: { page: 1, pageSize: 10, keyword: 'test' } })
      expect(result).toEqual(mockResponse)
    })
  })

  describe('TC-API-004: 创建用户API', () => {
    it('应正确调用创建用户接口', async () => {
      vi.mocked(request.post).mockResolvedValue({})
      
      const userData = { username: 'newuser', nickname: '新用户' }
      await userApi.createUser(userData)
      
      expect(request.post).toHaveBeenCalledWith('/user', userData)
    })
  })

  describe('TC-API-005: 更新用户API', () => {
    it('应正确调用更新用户接口', async () => {
      vi.mocked(request.put).mockResolvedValue({})
      
      const userData = { nickname: '修改后的昵称' }
      await userApi.updateUser(1, userData)
      
      expect(request.put).toHaveBeenCalledWith('/user/1', userData)
    })
  })

  describe('TC-API-006: 删除用户API', () => {
    it('应正确调用删除用户接口', async () => {
      vi.mocked(request.delete).mockResolvedValue({})
      
      await userApi.deleteUser(1)
      
      expect(request.delete).toHaveBeenCalledWith('/user/1')
    })
  })
})

describe('TC-API-007: 边界场景测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('API错误应正确抛出', async () => {
    vi.mocked(request.post).mockRejectedValue(new Error('网络错误'))
    
    await expect(userApi.login({ username: 'admin', password: '123456' })).rejects.toThrow('网络错误')
  })

  it('空参数应正常传递', async () => {
    vi.mocked(request.get).mockResolvedValue({ list: [], total: 0 })
    
    await userApi.getUserList({ page: 1, pageSize: 10 })
    
    expect(request.get).toHaveBeenCalled()
  })
})
