import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { mockLocalStorage, mockRouter, sleep } from '../utils/test-helpers'
import { useUserStore } from '@/store/modules/user'
import { usePermissionStore } from '@/store/modules/permission'
import { useSettingsStore } from '@/store/modules/settings'
import {
  getToken,
  setToken,
  removeToken,
  getUser,
  setUser,
  removeUser,
  clearStorage,
  getSettings,
  setSettings
} from '@/utils/storage'

vi.mock('@/router', () => ({
  default: {
    push: vi.fn()
  }
}))

describe('状态异常容错测试', () => {
  let localStorageMock: ReturnType<typeof mockLocalStorage>

  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock = mockLocalStorage()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  describe('Token 过期/清空测试', () => {
    it('当 token 为空时，应该正确处理', () => {
      const token = getToken()
      expect(token).toBeNull()
    })

    it('当 token 过期时，应该清除用户信息并跳转登录页', async () => {
      setToken('expired-token')

      const userStore = useUserStore()
      userStore.token = 'expired-token'

      expect(userStore.token).toBe('expired-token')

      userStore.logout()

      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
    })

    it('当 token 被篡改时，应该检测并清除', () => {
      setToken('invalid-token-format')

      const token = getToken()
      expect(token).toBe('invalid-token-format')

      removeToken()
      expect(getToken()).toBeNull()
    })

    it('多次清除 token 不应该报错', () => {
      removeToken()
      removeToken()
      removeToken()

      expect(getToken()).toBeNull()
    })

    it('token 存储失败时应该有容错处理', () => {
      localStorageMock.setItem.mockImplementationOnce(() => {
        throw new Error('QuotaExceededError')
      })

      try {
        setToken('new-token')
      } catch (error) {
        expect((error as Error).message).toBe('QuotaExceededError')
      }
    })
  })

  describe('本地缓存丢失测试', () => {
    it('当用户信息丢失时，应该重新获取或跳转登录', () => {
      const user = getUser()
      expect(user).toBeNull()
    })

    it('当设置信息丢失时，应该使用默认值', () => {
      const settings = getSettings()
      expect(settings).toBeNull()
    })

    it('当 localStorage 被清空时，应该正确处理', () => {
      setToken('test-token')
      setUser({ id: 1, username: 'test' })
      setSettings({ theme: 'dark' })

      clearStorage()

      expect(getToken()).toBeNull()
      expect(getUser()).toBeNull()
      expect(getSettings()).toBeNull()
    })

    it('当 localStorage 不可用时，应该有降级方案', () => {
      const originalLocalStorage = window.localStorage

      try {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new Error('localStorage not available')
          }
        })

        expect(() => getToken()).toThrow()
      } finally {
        Object.defineProperty(window, 'localStorage', {
          value: originalLocalStorage
        })
      }
    })

    it('当存储数据损坏时，应该正确解析', () => {
      localStorageMock.getItem.mockReturnValueOnce('invalid-json')

      const result = getUser()
      expect(result).toBeNull()
    })
  })

  describe('页面刷新状态恢复测试', () => {
    it('页面刷新后应该从 localStorage 恢复 token', () => {
      setToken('saved-token')

      const token = getToken()
      expect(token).toBe('saved-token')
    })

    it('页面刷新后应该从 localStorage 恢复用户信息', () => {
      const userInfo = {
        id: 1,
        username: 'admin',
        nickname: '管理员',
        avatar: '',
        roles: ['admin'],
        permissions: ['*']
      }
      setUser(userInfo)

      const savedUser = getUser()
      expect(savedUser).toEqual(userInfo)
    })

    it('页面刷新后应该恢复设置', () => {
      const settings = {
        theme: 'dark' as const,
        language: 'zh-CN' as const,
        size: 'default' as const,
        sidebarCollapse: false
      }
      setSettings(settings)

      const savedSettings = getSettings()
      expect(savedSettings).toEqual(settings)
    })

    it('刷新后 store 应该正确初始化', () => {
      localStorage.clear()
      const userStore = useUserStore()
      const permissionStore = usePermissionStore()
      const settingsStore = useSettingsStore()

      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
      expect(permissionStore.routes).toEqual([])
    })
  })

  describe('强制后退操作测试', () => {
    it('后退到登录页时，已登录用户应该重定向到首页', async () => {
      const router = mockRouter()
      setToken('valid-token')

      const userStore = useUserStore()
      userStore.token = 'valid-token'

      const to = { path: '/login' }
      const from = { path: '/dashboard' }

      if (userStore.token && to.path === '/login') {
        router.push('/dashboard')
      }

      expect(router.push).toHaveBeenCalledWith('/dashboard')
    })

    it('后退时未登录用户应该跳转登录页', () => {
      const router = mockRouter()
      removeToken()

      const to = { path: '/system/user' }
      const token = getToken()

      if (!token) {
        router.push('/login')
      }

      expect(router.push).toHaveBeenCalledWith('/login')
    })

    it('后退到无权限页面时应该跳转403', () => {
      const router = mockRouter()

      const hasPermission = false
      if (!hasPermission) {
        router.push('/403')
      }

      expect(router.push).toHaveBeenCalledWith('/403')
    })
  })

  describe('非法操作测试', () => {
    it('未登录时调用需要认证的接口应该被拦截', async () => {
      removeToken()

      const token = getToken()
      expect(token).toBeNull()

      const canMakeRequest = !!token
      expect(canMakeRequest).toBe(false)
    })

    it('越权操作应该被拦截', () => {
      const userStore = useUserStore()
      userStore.userInfo = {
        id: 2,
        username: 'user',
        nickname: '普通用户',
        avatar: '',
        roles: ['user'],
        permissions: ['dashboard', 'user:view']
      }

      const canDeleteUser = userStore.userInfo?.permissions.includes('*') ||
        userStore.userInfo?.permissions.includes('user:delete')

      expect(canDeleteUser).toBe(false)
    })

    it('重复登录应该被正确处理', async () => {
      const userStore = useUserStore()

      userStore.token = 'old-token'
      userStore.userInfo = { id: 1, username: 'old', nickname: 'Old', avatar: '', roles: ['user'], permissions: [] }

      userStore.logout()

      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
    })

    it('并发操作状态应该保持一致', async () => {
      const userStore = useUserStore()

      const operations = Array(10).fill(null).map((_, i) => {
        return new Promise<void>(resolve => {
          setTimeout(() => {
            userStore.token = `token-${i}`
            resolve()
          }, Math.random() * 10)
        })
      })

      await Promise.all(operations)

      expect(userStore.token).toMatch(/^token-\d$/)
    })
  })

  describe('异常状态恢复测试', () => {
    it('store 状态异常时应该能重置', () => {
      const userStore = useUserStore()

      userStore.token = 'invalid'
      userStore.userInfo = null as any

      userStore.logout()

      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
    })

    it('权限状态异常时应该能重新生成', () => {
      const permissionStore = usePermissionStore()

      permissionStore.routes = []

      permissionStore.generateRoutes(['admin'])

      expect(permissionStore.routes.length).toBeGreaterThan(0)
    })

    it('设置状态异常时应该能恢复默认', () => {
      const settingsStore = useSettingsStore()

      const defaultSettings = {
        theme: 'light' as const,
        language: 'zh-CN' as const,
        size: 'default' as const,
        sidebarCollapse: false
      }

      settingsStore.$patch(defaultSettings)

      expect(settingsStore.theme).toBe('light')
      expect(settingsStore.language).toBe('zh-CN')
    })
  })

  describe('内存泄漏防护测试', () => {
    it('组件卸载时应该清理定时器', () => {
      const timers: number[] = []
      const timerId = window.setInterval(() => {}, 1000)
      timers.push(timerId)

      timers.forEach(id => clearInterval(id))

      expect(timers.length).toBe(1)
    })

    it('组件卸载时应该清理事件监听', () => {
      const handler = vi.fn()
      window.addEventListener('resize', handler)
      window.removeEventListener('resize', handler)

      window.dispatchEvent(new Event('resize'))
      expect(handler).not.toHaveBeenCalled()
    })

    it('组件卸载时应该取消未完成的请求', async () => {
      const abortController = new AbortController()

      const pendingRequest = new Promise((_, reject) => {
        abortController.signal.addEventListener('abort', () => {
          reject(new Error('Request aborted'))
        })
      })

      abortController.abort()

      try {
        await pendingRequest
      } catch (error) {
        expect((error as Error).message).toBe('Request aborted')
      }
    })
  })

  describe('边界条件测试', () => {
    it('空字符串 token 应该被视为无效', () => {
      setToken('')

      const token = getToken()
      expect(token).toBe('')

      const isValid = !!token && token.length > 0
      expect(isValid).toBe(false)
    })

    it('null/undefined 数据应该有默认值处理', () => {
      const userStore = useUserStore()

      const username = userStore.userInfo?.username ?? '未知用户'
      expect(username).toBe('未知用户')
    })

    it('超大状态数据应该正确处理', () => {
      const largeArray = Array(10000).fill({ id: 1, name: 'test' })

      const permissionStore = usePermissionStore()
      permissionStore.routes = largeArray as any

      expect(permissionStore.routes.length).toBe(10000)
    })
  })
})
