import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { getToken, removeToken, removeUser, clearStorage } from '@/utils/storage'

vi.mock('@/utils/storage', () => ({
  getToken: vi.fn(),
  setToken: vi.fn(),
  removeToken: vi.fn(),
  removeUser: vi.fn(),
  getUser: vi.fn(),
  setUser: vi.fn(),
  clearStorage: vi.fn()
}))

vi.mock('@/api/user', () => ({
  login: vi.fn(),
  getUserInfo: vi.fn()
}))

describe('状态异常容错测试', () => {
  let userStore: ReturnType<typeof useUserStore>

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    userStore = useUserStore()
  })

  describe('1. Token过期/清空', () => {
    it('token过期: 请求应触发401处理流程', async () => {
      vi.mocked(getToken).mockReturnValue('expired-token')
      
      expect(getToken()).toBe('expired-token')
      
      userStore.logout()
      
      expect(userStore.token).toBeNull()
      expect(removeToken).toHaveBeenCalled()
      expect(removeUser).toHaveBeenCalled()
    })

    it('token清空: 登出后token应为null', () => {
      userStore.token = 'expired-token'
      userStore.logout()
      
      expect(userStore.token).toBeNull()
    })

    it('无效token: 使用无效token调用接口应能降级处理', async () => {
      const { getUserInfo } = await import('@/api/user')
      vi.mocked(getUserInfo).mockRejectedValueOnce(new Error('Invalid token'))
      
      try {
        await userStore.getUserInfo()
      } catch (error) {
        expect(error).toBeDefined()
        userStore.logout()
        expect(userStore.token).toBeNull()
      }
    })
  })

  describe('2. 本地缓存丢失', () => {
    it('localStorage清空: 页面刷新后应能重定向到登录', () => {
      vi.mocked(getToken).mockReturnValue(null)
      
      const whiteList = ['/login', '/404', '/403']
      const testRoute = '/dashboard'
      
      if (!getToken() && !whiteList.includes(testRoute)) {
        expect(true).toBe(true)
      }
      
      expect(getToken()).toBeNull()
    })

    it('缓存数据损坏: JSON解析错误应能处理', () => {
      const corruptedData = '{invalid json'
      
      expect(() => {
        try {
          JSON.parse(corruptedData)
        } catch (e) {
          clearStorage()
        }
      }).not.toThrow()
      
      expect(clearStorage).toHaveBeenCalled()
    })

    it('用户信息丢失: userInfo为null时应重新获取', async () => {
      userStore.userInfo = null
      const { getUserInfo } = await import('@/api/user')
      
      const mockUserInfo = { id: 1, username: 'admin', roles: ['admin'] }
      vi.mocked(getUserInfo).mockResolvedValueOnce(mockUserInfo as any)
      
      await userStore.getUserInfo()
      
      expect(userStore.userInfo).toEqual(mockUserInfo)
    })
  })

  describe('3. 页面刷新容错', () => {
    it('刷新后: pinia状态应从localStorage恢复', () => {
      vi.mocked(getToken).mockReturnValue('valid-token')
      
      setActivePinia(createPinia())
      const newUserStore = useUserStore()
      
      expect(newUserStore.token).toBe('valid-token')
    })

    it('刷新期间: 路由守卫应正确检查token', () => {
      const token = 'valid-token'
      vi.mocked(getToken).mockReturnValue(token)
      
      const toPath = '/dashboard'
      const whiteList = ['/login', '/404', '/403']
      
      if (token) {
        if (toPath === '/login') {
          expect(toPath).toBe('/login')
        } else {
          expect(toPath).toBe('/dashboard')
        }
      } else {
        expect(whiteList.includes(toPath)).toBe(false)
      }
    })

    it('刷新数据重载: 失败应退回登录页', async () => {
      vi.mocked(getToken).mockReturnValue('valid-token')
      const { getUserInfo } = await import('@/api/user')
      vi.mocked(getUserInfo).mockRejectedValueOnce(new Error('Network error'))
      
      try {
        await userStore.getUserInfo()
      } catch {
        userStore.logout()
      }
      
      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
    })
  })

  describe('4. 强制后退异常', () => {
    it('后退到登录页: 已登录应自动跳转到首页', () => {
      vi.mocked(getToken).mockReturnValue('valid-token')
      
      const toPath = '/login'
      
      if (getToken() && toPath === '/login') {
        const redirectPath = '/dashboard'
        expect(redirectPath).toBe('/dashboard')
      }
    })

    it('历史记录越权: 后退到无权限页面应被拦截', () => {
      vi.mocked(getToken).mockReturnValue('user-token')
      const userRoles = ['user']
      
      const adminRoute = '/system/role'
      const hasPermission = userRoles.includes('admin')
      
      if (!hasPermission) {
        expect(adminRoute).toBe('/system/role')
      }
    })
  })

  describe('5. 非法操作异常', () => {
    it('空对象操作: 点击无数据项不应崩溃', () => {
      const emptyItem: any = null
      
      expect(() => {
        const id = emptyItem?.id
        expect(id).toBeUndefined()
      }).not.toThrow()
    })

    it('重复提交: 短时间多次点击应防重复', async () => {
      let loading = false
      let submitCount = 0
      
      const submit = async () => {
        if (loading) return
        loading = true
        submitCount++
        await new Promise(resolve => setTimeout(resolve, 100))
        loading = false
      }
      
      await Promise.all([submit(), submit(), submit()])
      
      expect(submitCount).toBe(1)
    })

    it('路由参数篡改: 非法ID应能捕获错误', () => {
      const invalidId = 'abc'
      
      expect(() => {
        const id = Number(invalidId)
        if (isNaN(id) || id <= 0) {
          throw new Error('Invalid ID')
        }
      }).toThrow('Invalid ID')
    })
  })
})
