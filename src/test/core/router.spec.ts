import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createRouter, createWebHashHistory } from 'vue-router'
import { constantRoutes, asyncRoutes } from '@/router'

describe('路由功能测试', () => {
  describe('TC-ROUTER-001: 路由配置检查', () => {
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

    it('应包含首页路由', () => {
      const dashboardRoute = asyncRoutes.find(r => r.path === '/')
      expect(dashboardRoute).toBeDefined()
      const dashboardChild = dashboardRoute?.children?.find(c => c.path === 'dashboard')
      expect(dashboardChild).toBeDefined()
    })

    it('应包含系统管理路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      expect(systemRoute).toBeDefined()
      expect(systemRoute?.children?.length).toBeGreaterThanOrEqual(3)
    })
  })

  describe('TC-ROUTER-002: 路由元信息', () => {
    it('登录路由应标记为隐藏', () => {
      const loginRoute = constantRoutes.find(r => r.path === '/login')
      expect(loginRoute?.meta?.hidden).toBe(true)
    })

    it('404路由应标记为隐藏', () => {
      const notFoundRoute = constantRoutes.find(r => r.path === '/404')
      expect(notFoundRoute?.meta?.hidden).toBe(true)
    })

    it('首页路由应有标题和图标', () => {
      const dashboardRoute = asyncRoutes.find(r => r.path === '/')
      const dashboardChild = dashboardRoute?.children?.find(c => c.path === 'dashboard')
      expect(dashboardChild?.meta?.title).toBe('首页')
      expect(dashboardChild?.meta?.icon).toBe('HomeFilled')
    })
  })

  describe('TC-ROUTER-003: 路由跳转', () => {
    let router: any

    beforeEach(() => {
      router = createRouter({
        history: createWebHashHistory(),
        routes: [...constantRoutes, ...asyncRoutes]
      })
    })

    it('应能导航到登录页', async () => {
      await router.push('/login')
      expect(router.currentRoute.value.path).toBe('/login')
    })

    it('应能导航到404页', async () => {
      await router.push('/404')
      expect(router.currentRoute.value.path).toBe('/404')
    })

    it('根路径应重定向到dashboard', async () => {
      const dashboardRoute = asyncRoutes.find(r => r.path === '/')
      expect(dashboardRoute?.redirect).toBe('/dashboard')
    })
  })

  describe('TC-ROUTER-004: 系统管理子路由', () => {
    it('应包含用户管理路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const userRoute = systemRoute?.children?.find(c => c.path === 'user')
      expect(userRoute).toBeDefined()
      expect(userRoute?.name).toBe('User')
      expect(userRoute?.meta?.title).toBe('用户管理')
    })

    it('应包含角色管理路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const roleRoute = systemRoute?.children?.find(c => c.path === 'role')
      expect(roleRoute).toBeDefined()
      expect(roleRoute?.name).toBe('Role')
      expect(roleRoute?.meta?.title).toBe('角色管理')
    })

    it('应包含菜单管理路由', () => {
      const systemRoute = asyncRoutes.find(r => r.path === '/system')
      const menuRoute = systemRoute?.children?.find(c => c.path === 'menu')
      expect(menuRoute).toBeDefined()
      expect(menuRoute?.name).toBe('Menu')
      expect(menuRoute?.meta?.title).toBe('菜单管理')
    })
  })
})
