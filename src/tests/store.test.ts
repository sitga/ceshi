import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore } from '@/store/modules/user'
import * as userApi from '@/api/user'
import * as storage from '@/utils/storage'

vi.mock('@/api/user', () => ({
  login: vi.fn(),
  getUserInfo: vi.fn()
}))

vi.mock('@/utils/storage', () => ({
  getToken: vi.fn(),
  setToken: vi.fn(),
  removeToken: vi.fn(),
  setUser: vi.fn(),
  getUser: vi.fn(),
  removeUser: vi.fn()
}))

describe('User Store 测试', () => {
  let userStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    userStore = useUserStore()
  })

  describe('TC-STORE-001: 初始状态', () => {
    it('初始token应为null或undefined', () => {
      expect(userStore.token === null || userStore.token === undefined).toBe(true)
    })

    it('初始userInfo应为null', () => {
      expect(userStore.userInfo).toBeNull()
    })
  })

  describe('TC-STORE-002: 登录功能', () => {
    const mockLoginResult = {
      token: 'mock-token-123',
      userInfo: {
        id: 1,
        username: 'admin',
        nickname: '超级管理员',
        avatar: '',
        roles: ['admin'],
        permissions: ['*']
      }
    }

    it('登录成功应更新token', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('admin', '123456')
      
      expect(userStore.token).toBe(mockLoginResult.token)
    })

    it('登录成功应更新userInfo', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('admin', '123456')
      
      expect(userStore.userInfo).toEqual(mockLoginResult.userInfo)
    })

    it('登录成功应调用setToken', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('admin', '123456')
      
      expect(storage.setToken).toHaveBeenCalledWith(mockLoginResult.token)
    })

    it('登录成功应调用setUser', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('admin', '123456')
      
      expect(storage.setUser).toHaveBeenCalledWith(mockLoginResult.userInfo)
    })

    it('登录失败应抛出错误', async () => {
      vi.mocked(userApi.login).mockRejectedValue(new Error('登录失败'))
      
      await expect(userStore.login('wrong', 'wrong')).rejects.toThrow('登录失败')
    })
  })

  describe('TC-STORE-003: 获取用户信息', () => {
    const mockUserInfo = {
      id: 1,
      username: 'admin',
      nickname: '超级管理员',
      avatar: '',
      roles: ['admin'],
      permissions: ['*']
    }

    it('获取用户信息成功应更新userInfo', async () => {
      vi.mocked(userApi.getUserInfo).mockResolvedValue(mockUserInfo as any)
      
      const result = await userStore.getUserInfo()
      
      expect(userStore.userInfo).toEqual(mockUserInfo)
      expect(result).toEqual(mockUserInfo)
    })

    it('获取用户信息失败应抛出错误', async () => {
      vi.mocked(userApi.getUserInfo).mockRejectedValue(new Error('获取失败'))
      
      await expect(userStore.getUserInfo()).rejects.toThrow('获取失败')
    })
  })

  describe('TC-STORE-004: 登出功能', () => {
    it('登出应清空token', () => {
      userStore.token = 'mock-token'
      userStore.logout()
      
      expect(userStore.token).toBeNull()
    })

    it('登出应清空userInfo', () => {
      userStore.userInfo = { id: 1 } as any
      userStore.logout()
      
      expect(userStore.userInfo).toBeNull()
    })

    it('登出应调用removeToken', () => {
      userStore.logout()
      
      expect(storage.removeToken).toHaveBeenCalled()
    })

    it('登出应调用removeUser', () => {
      userStore.logout()
      
      expect(storage.removeUser).toHaveBeenCalled()
    })
  })
})

describe('TC-STORE-005: 边界场景测试', () => {
  let userStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    userStore = useUserStore()
  })

  it('连续登录应正确更新状态', async () => {
    const mockResult1 = {
      token: 'token1',
      userInfo: { id: 1, username: 'user1', nickname: '用户1', avatar: '', roles: ['user'], permissions: [] }
    }
    const mockResult2 = {
      token: 'token2',
      userInfo: { id: 2, username: 'user2', nickname: '用户2', avatar: '', roles: ['admin'], permissions: ['*'] }
    }
    
    vi.mocked(userApi.login)
      .mockResolvedValueOnce(mockResult1 as any)
      .mockResolvedValueOnce(mockResult2 as any)
    
    await userStore.login('user1', '123456')
    expect(userStore.token).toBe('token1')
    
    await userStore.login('user2', '123456')
    expect(userStore.token).toBe('token2')
  })

  it('登录后登出再登录应正常工作', async () => {
    const mockResult = {
      token: 'token',
      userInfo: { id: 1, username: 'admin', nickname: '管理员', avatar: '', roles: ['admin'], permissions: ['*'] }
    }
    
    vi.mocked(userApi.login).mockResolvedValue(mockResult as any)
    
    await userStore.login('admin', '123456')
    expect(userStore.token).toBe('token')
    
    userStore.logout()
    expect(userStore.token).toBeNull()
    
    await userStore.login('admin', '123456')
    expect(userStore.token).toBe('token')
  })
})
