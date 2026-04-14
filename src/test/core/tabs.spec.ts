import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTabsStore } from '@/store'

describe('标签页管理功能测试', () => {
  let tabsStore: ReturnType<typeof useTabsStore>

  beforeEach(() => {
    const pinia = createPinia()
    setActivePinia(pinia)
    tabsStore = useTabsStore()
  })

  describe('TC-TABS-001: 初始化状态', () => {
    it('应默认包含首页标签', () => {
      expect(tabsStore.tabs).toHaveLength(1)
      expect(tabsStore.tabs[0]).toMatchObject({
        path: '/dashboard',
        title: '首页',
        closable: false
      })
    })

    it('默认激活标签应为首页', () => {
      expect(tabsStore.activeTab).toBe('/dashboard')
    })
  })

  describe('TC-TABS-002: 添加标签', () => {
    it('添加新标签应成功', () => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })

      expect(tabsStore.tabs).toHaveLength(2)
      expect(tabsStore.tabs[1]).toMatchObject({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
    })

    it('添加重复标签不应重复添加', () => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })

      expect(tabsStore.tabs).toHaveLength(2)
    })

    it('添加标签后应自动激活该标签', () => {
      tabsStore.addTab({
        path: '/system/role',
        title: '角色管理',
        closable: true
      })

      expect(tabsStore.activeTab).toBe('/system/role')
    })
  })

  describe('TC-TABS-003: 切换激活标签', () => {
    it('设置激活标签应成功', () => {
      tabsStore.setActiveTab('/system/user')
      expect(tabsStore.activeTab).toBe('/system/user')
    })
  })

  describe('TC-TABS-004: 关闭标签', () => {
    beforeEach(() => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
      tabsStore.addTab({
        path: '/system/role',
        title: '角色管理',
        closable: true
      })
    })

    it('关闭指定标签应成功', () => {
      tabsStore.removeTab('/system/user')

      expect(tabsStore.tabs).toHaveLength(2)
      expect(tabsStore.tabs.find(t => t.path === '/system/user')).toBeUndefined()
    })

    it('关闭当前激活标签应自动切换到前一个标签', () => {
      tabsStore.setActiveTab('/system/role')
      tabsStore.removeTab('/system/role')

      expect(tabsStore.activeTab).toBe('/system/user')
    })

    it('关闭非激活标签不应改变当前激活标签', () => {
      tabsStore.setActiveTab('/system/role')
      tabsStore.removeTab('/system/user')

      expect(tabsStore.activeTab).toBe('/system/role')
    })
  })

  describe('TC-TABS-005: 关闭其他标签', () => {
    beforeEach(() => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
      tabsStore.addTab({
        path: '/system/role',
        title: '角色管理',
        closable: true
      })
    })

    it('关闭其他标签应保留当前标签和首页', () => {
      tabsStore.setActiveTab('/system/user')
      tabsStore.closeOtherTabs('/system/user')

      expect(tabsStore.tabs).toHaveLength(2)
      expect(tabsStore.tabs.find(t => t.path === '/dashboard')).toBeDefined()
      expect(tabsStore.tabs.find(t => t.path === '/system/user')).toBeDefined()
      expect(tabsStore.tabs.find(t => t.path === '/system/role')).toBeUndefined()
    })
  })

  describe('TC-TABS-006: 关闭全部标签', () => {
    beforeEach(() => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
      tabsStore.addTab({
        path: '/system/role',
        title: '角色管理',
        closable: true
      })
    })

    it('关闭全部标签应只保留首页', () => {
      tabsStore.closeAllTabs()

      expect(tabsStore.tabs).toHaveLength(1)
      expect(tabsStore.tabs[0].path).toBe('/dashboard')
    })

    it('关闭全部后激活标签应为首页', () => {
      tabsStore.setActiveTab('/system/role')
      tabsStore.closeAllTabs()

      expect(tabsStore.activeTab).toBe('/dashboard')
    })
  })

  describe('TC-TABS-007: 首页标签不可关闭', () => {
    it('首页标签closable属性应为false', () => {
      expect(tabsStore.tabs[0].closable).toBe(false)
    })
  })
})
