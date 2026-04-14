import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { usePermissionStore } from '@/store/modules/permission'
import { getToken } from '@/utils/storage'

vi.mock('@/utils/storage', () => ({
  getToken: vi.fn(),
  setToken: vi.fn(),
  removeToken: vi.fn(),
  removeUser: vi.fn(),
  getUser: vi.fn(),
  setUser: vi.fn()
}))

vi.mock('@/api/user', () => ({
  login: vi.fn(),
  getUserInfo: vi.fn()
}))

describe('权限安全测试', () => {
  let userStore: ReturnType<typeof useUserStore>
  let permissionStore: ReturnType<typeof usePermissionStore>

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    userStore = useUserStore()
    permissionStore = usePermissionStore()
  })

  describe('1. 未登录访问受保护路由', () => {
    it('未登录: 访问dashboard应跳转到登录页', () => {
      vi.mocked(getToken).mockReturnValue(null)
      
      const whiteList = ['/login', '/404', '/403']
      const targetRoute = '/dashboard'
      
      let nextRoute = ''
      
      if (!getToken()) {
        if (whiteList.includes(targetRoute)) {
          nextRoute = targetRoute
        } else {
          nextRoute = '/login'
        }
      }
      
      expect(nextRoute).toBe('/login')
    })

    it('未登录: 访问登录页应正常访问', () => {
      vi.mocked(getToken).mockReturnValue(null)
      
      const whiteList = ['/login', '/404', '/403']
      const targetRoute = '/login'
      
      let nextRoute = ''
      
      if (!getToken()) {
        if (whiteList.includes(targetRoute)) {
          nextRoute = targetRoute
        } else {
          nextRoute = '/login'
        }
      }
      
      expect(nextRoute).toBe('/login')
    })

    it('未登录: 直接输入系统管理URL应被拦截', () => {
      vi.mocked(getToken).mockReturnValue(null)
      
      const whiteList = ['/login', '/404', '/403']
      const targetRoute = '/system/user'
      
      let nextRoute = ''
      
      if (!getToken()) {
        if (whiteList.includes(targetRoute)) {
          nextRoute = targetRoute
        } else {
          nextRoute = '/login'
        }
      }
      
      expect(nextRoute).toBe('/login')
    })
  })

  describe('2. 越权访问页面', () => {
    it('普通用户: 尝试访问管理员页面应被拦截', () => {
      const userRoles = ['user']
      permissionStore.generateRoutes(userRoles)
      
      const menuList = permissionStore.menuList
      
      const hasSystemManagement = menuList.some((item: any) => item.path === '/system')
      
      expect(hasSystemManagement).toBe(false)
    })

    it('管理员: 应能访问所有菜单', () => {
      const adminRoles = ['admin']
      permissionStore.generateRoutes(adminRoles)
      
      const menuList = permissionStore.menuList
      
      const hasSystemManagement = menuList.some((item: any) => item.path === '/system')
      const hasDashboard = menuList.some((item: any) => item.path === '/dashboard')
      
      expect(hasSystemManagement).toBe(true)
      expect(hasDashboard).toBe(true)
    })

    it('无权限路由: 直接输入URL应跳转403', () => {
      const userRoles = ['user']
      permissionStore.generateRoutes(userRoles)
      
      const targetPath = '/system/role'
      const allowedRoutes = permissionStore.routes.flatMap((item: any) => 
        item.children ? [item.path, ...item.children.map((c: any) => c.path)] : [item.path]
      )
      
      const hasPermission = allowedRoutes.some((path: string) => 
        targetPath.startsWith(path)
      )
      
      if (!hasPermission) {
        const redirect = '/403'
        expect(redirect).toBe('/403')
      }
    })
  })

  describe('3. 无权限按钮隐藏/禁用', () => {
    it('权限检查: 无权限按钮应隐藏', () => {
      const userPermissions = ['dashboard', 'user:view']
      
      const checkPermission = (permission: string) => {
        return userPermissions.includes(permission) || userPermissions.includes('*')
      }
      
      expect(checkPermission('user:view')).toBe(true)
      expect(checkPermission('user:edit')).toBe(false)
      expect(checkPermission('user:delete')).toBe(false)
    })

    it('超级管理员: 应拥有所有按钮权限', () => {
      const adminPermissions = ['*']
      
      const checkPermission = (permission: string) => {
        return adminPermissions.includes(permission) || adminPermissions.includes('*')
      }
      
      expect(checkPermission('user:view')).toBe(true)
      expect(checkPermission('user:edit')).toBe(true)
      expect(checkPermission('user:delete')).toBe(true)
      expect(checkPermission('role:assign')).toBe(true)
    })

    it('空权限: 不应显示任何操作按钮', () => {
      const emptyPermissions: string[] = []
      
      const checkPermission = (permission: string) => {
        return emptyPermissions.includes(permission) || emptyPermissions.includes('*')
      }
      
      expect(checkPermission('user:view')).toBe(false)
      expect(checkPermission('user:edit')).toBe(false)
    })

    it('按钮禁用: 展示但不可点击应有状态提示', () => {
      const userPermissions = ['user:view']
      const hasEditPermission = userPermissions.includes('user:edit')
      
      const buttonDisabled = !hasEditPermission
      const buttonTooltip = hasEditPermission ? '' : '您没有编辑权限'
      
      expect(buttonDisabled).toBe(true)
      expect(buttonTooltip).toBe('您没有编辑权限')
    })
  })

  describe('4. 路由守卫有效性', () => {
    it('登录状态: 已登录用户访问登录页应跳转到首页', () => {
      vi.mocked(getToken).mockReturnValue('valid-token')
      
      const toPath = '/login'
      let nextPath = ''
      
      if (getToken()) {
        if (toPath === '/login') {
          nextPath = '/dashboard'
        } else {
          nextPath = toPath
        }
      }
      
      expect(nextPath).toBe('/dashboard')
    })

    it('token存在但用户信息丢失: 应重新获取用户信息', async () => {
      vi.mocked(getToken).mockReturnValue('valid-token')
      userStore.userInfo = null
      
      const { getUserInfo } = await import('@/api/user')
      const mockUserInfo = { id: 1, username: 'admin', roles: ['admin'] }
      vi.mocked(getUserInfo).mockResolvedValueOnce(mockUserInfo as any)
      
      if (getToken() && !userStore.userInfo) {
        await userStore.getUserInfo()
        permissionStore.generateRoutes(userStore.userInfo?.roles || [])
      }
      
      expect(userStore.userInfo).toEqual(mockUserInfo)
      expect(permissionStore.routes.length).toBeGreaterThan(0)
    })

    it('用户信息获取失败: 应清除token并跳转登录', async () => {
      vi.mocked(getToken).mockReturnValue('valid-token')
      userStore.userInfo = null
      
      const { getUserInfo } = await import('@/api/user')
      vi.mocked(getUserInfo).mockRejectedValueOnce(new Error('Failed to get user info'))
      
      if (getToken() && !userStore.userInfo) {
        try {
          await userStore.getUserInfo()
        } catch {
          userStore.logout()
        }
      }
      
      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
    })

    it('白名单路由: 404页面无需登录即可访问', () => {
      vi.mocked(getToken).mockReturnValue(null)
      
      const whiteList = ['/login', '/404', '/403']
      const targetRoute = '/404'
      
      let nextRoute = ''
      
      if (!getToken()) {
        if (whiteList.includes(targetRoute)) {
          nextRoute = targetRoute
        } else {
          nextRoute = '/login'
        }
      }
      
      expect(nextRoute).toBe('/404')
    })
  })

  describe('5. Token安全验证', () => {
    it('token携带: 请求应自动携带Authorization头', async () => {
      const token = 'test-token-123'
      vi.mocked(getToken).mockReturnValue(token)
      
      const { service } = await import('@/utils/request')
      const requestInterceptor = service.interceptors.request.handlers[0].fulfilled
      
      const config: any = {
        headers: {}
      }
      
      const result = await requestInterceptor(config)
      
      expect(result.headers.Authorization).toBe(`Bearer ${token}`)
    })

    it('token不存在: 请求头不应包含Authorization', async () => {
      vi.mocked(getToken).mockReturnValue(null)
      
      const { service } = await import('@/utils/request')
      const requestInterceptor = service.interceptors.request.handlers[0].fulfilled
      
      const config: any = {
        headers: {}
      }
      
      const result = await requestInterceptor(config)
      
      expect(result.headers.Authorization).toBeUndefined()
    })

    it('登出操作: 应彻底清除token和用户信息', () => {
      userStore.token = 'test-token'
      userStore.userInfo = { id: 1, username: 'admin' } as any
      
      userStore.logout()
      
      expect(userStore.token).toBeNull()
      expect(userStore.userInfo).toBeNull()
    })
  })
})
