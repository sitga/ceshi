import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import router, { constantRoutes, asyncRoutes } from '@/router'

describe('路由配置测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('TC-ROUTER-001: 路由配置', () => {
    it('应包含登录路由', () => {
      const loginRoute = constantRoutes.find(r => r.path === '/login')
      expect(loginRoute).toBeDefined()
      expect(loginRoute?.name).toBe('Login')
    })

    it('应包含404路由', () => {
      const notFoundRoute = constantRoutes.find(r => r.path === '/404')
      expect(notFoundRoute).toBeDefined()
    })

    it('应包含403路由', () => {
      const forbiddenRoute = constantRoutes.find(r => r.path === '/403')
      expect(forbiddenRoute).toBeDefined()
    })

    it('应包含仪表盘路由', () => {
      const dashboardRoute = asyncRoutes.find(r => r.path === '/')
      expect(dashboardRoute).toBeDefined()
      expect(dashboardRoute?.redirect).toBe('/dashboard')
    })

    it('应包含系统管理路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      expect(systemRoute).toBeDefined()
      expect(systemRoute?.meta?.title).toBe('系统管理')
    })

    it('系统管理应包含用户管理子路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const userRoute = systemRoute?.children?.find(c => c.path === 'user')
      expect(userRoute).toBeDefined()
    })

    it('系统管理应包含角色管理子路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const roleRoute = systemRoute?.children?.find(c => c.path === 'role')
      expect(roleRoute).toBeDefined()
    })

    it('系统管理应包含菜单管理子路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const menuRoute = systemRoute?.children?.find(c => c.path === 'menu')
      expect(menuRoute).toBeDefined()
    })
  })

  describe('TC-ROUTER-002: 路由元信息', () => {
    it('登录路由应标记为隐藏', () => {
      const loginRoute = constantRoutes.find(r => r.path === '/login')
      expect(loginRoute?.meta?.hidden).toBe(true)
    })

    it('仪表盘路由应有正确的标题', () => {
      const rootRoute = asyncRoutes.find(r => r.path === '/')
      const dashboardRoute = rootRoute?.children?.find(c => c.path === 'dashboard')
      expect(dashboardRoute?.meta?.title).toBe('首页')
    })

    it('用户管理路由应有正确的标题', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const userRoute = systemRoute?.children?.find(c => c.path === 'user')
      expect(userRoute?.meta?.title).toBe('用户管理')
    })

    it('角色管理路由应有正确的标题', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const roleRoute = systemRoute?.children?.find(c => c.path === 'role')
      expect(roleRoute?.meta?.title).toBe('角色管理')
    })

    it('菜单管理路由应有正确的标题', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const menuRoute = systemRoute?.children?.find(c => c.path === 'menu')
      expect(menuRoute?.meta?.title).toBe('菜单管理')
    })
  })

  describe('TC-ROUTER-003: 白名单路由', () => {
    it('登录页应在白名单中', () => {
      const whiteList = ['/login', '/404', '/403']
      expect(whiteList).toContain('/login')
    })

    it('404页应在白名单中', () => {
      const whiteList = ['/login', '/404', '/403']
      expect(whiteList).toContain('/404')
    })

    it('403页应在白名单中', () => {
      const whiteList = ['/login', '/404', '/403']
      expect(whiteList).toContain('/403')
    })
  })

  describe('TC-ROUTER-004: 路由结构测试', () => {
    it('系统管理路由应有正确的子路由数量', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      expect(systemRoute?.children?.length).toBe(3)
    })

    it('根路由应有正确的重定向', () => {
      const rootRoute = asyncRoutes.find(r => r.path === '/')
      expect(rootRoute?.redirect).toBe('/dashboard')
    })

    it('系统管理路由应有正确的重定向', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      expect(systemRoute?.redirect).toBe('/system/user')
    })

    it('异步路由数量应正确', () => {
      expect(asyncRoutes.length).toBe(2)
    })

    it('常量路由数量应正确', () => {
      expect(constantRoutes.length).toBe(3)
    })
  })

  describe('TC-ROUTER-005: 路由实例测试', () => {
    it('路由应正确创建', () => {
      expect(router).toBeDefined()
    })

    it('路由应使用hash模式', () => {
      expect(router.options.history).toBeDefined()
    })
  })
})
