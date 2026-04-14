import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTabsStore } from '@/store/modules/tabs'

describe('Tabs Store 测试', () => {
  let tabsStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    tabsStore = useTabsStore()
  })

  describe('TC-TABS-001: 初始状态', () => {
    it('初始应有首页标签', () => {
      expect(tabsStore.tabs.length).toBe(1)
      expect(tabsStore.tabs[0].path).toBe('/dashboard')
      expect(tabsStore.tabs[0].title).toBe('首页')
    })

    it('首页标签应不可关闭', () => {
      expect(tabsStore.tabs[0].closable).toBe(false)
    })

    it('初始激活标签应为首页', () => {
      expect(tabsStore.activeTab).toBe('/dashboard')
    })
  })

  describe('TC-TABS-002: 添加标签', () => {
    it('应能添加新标签', () => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
      
      expect(tabsStore.tabs.length).toBe(2)
      expect(tabsStore.tabs[1].path).toBe('/system/user')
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
      
      expect(tabsStore.tabs.length).toBe(2)
    })

    it('添加标签后应激活该标签', () => {
      tabsStore.addTab({
        path: '/system/user',
        title: '用户管理',
        closable: true
      })
      
      expect(tabsStore.activeTab).toBe('/system/user')
    })
  })

  describe('TC-TABS-003: 删除标签', () => {
    beforeEach(() => {
      tabsStore.addTab({ path: '/system/user', title: '用户管理', closable: true })
      tabsStore.addTab({ path: '/system/role', title: '角色管理', closable: true })
    })

    it('应能删除标签', () => {
      tabsStore.removeTab('/system/user')
      
      expect(tabsStore.tabs.length).toBe(2)
      expect(tabsStore.tabs.find((t: any) => t.path === '/system/user')).toBeUndefined()
    })

    it('删除当前激活标签应切换到相邻标签', () => {
      tabsStore.setActiveTab('/system/user')
      tabsStore.removeTab('/system/user')
      
      expect(tabsStore.activeTab).toBe('/system/role')
    })

    it('删除最后一个标签应切换到首页', () => {
      tabsStore.removeTab('/system/role')
      tabsStore.removeTab('/system/user')
      
      expect(tabsStore.activeTab).toBe('/dashboard')
    })
  })

  describe('TC-TABS-004: 设置激活标签', () => {
    it('应能设置激活标签', () => {
      tabsStore.setActiveTab('/system/user')
      
      expect(tabsStore.activeTab).toBe('/system/user')
    })
  })

  describe('TC-TABS-005: 关闭其他标签', () => {
    beforeEach(() => {
      tabsStore.addTab({ path: '/system/user', title: '用户管理', closable: true })
      tabsStore.addTab({ path: '/system/role', title: '角色管理', closable: true })
    })

    it('应能关闭其他标签', () => {
      tabsStore.closeOtherTabs('/system/user')
      
      expect(tabsStore.tabs.length).toBe(2)
      expect(tabsStore.tabs[1].path).toBe('/system/user')
    })

    it('关闭其他标签后应激活指定标签', () => {
      tabsStore.closeOtherTabs('/system/user')
      
      expect(tabsStore.activeTab).toBe('/system/user')
    })
  })

  describe('TC-TABS-006: 关闭所有标签', () => {
    beforeEach(() => {
      tabsStore.addTab({ path: '/system/user', title: '用户管理', closable: true })
      tabsStore.addTab({ path: '/system/role', title: '角色管理', closable: true })
    })

    it('应能关闭所有可关闭标签', () => {
      tabsStore.closeAllTabs()
      
      expect(tabsStore.tabs.length).toBe(1)
      expect(tabsStore.tabs[0].path).toBe('/dashboard')
    })

    it('关闭所有标签后应激活首页', () => {
      tabsStore.closeAllTabs()
      
      expect(tabsStore.activeTab).toBe('/dashboard')
    })
  })
})

describe('TC-TABS-007: 边界场景测试', () => {
  let tabsStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    tabsStore = useTabsStore()
  })

  it('快速添加多个标签应正常工作', () => {
    for (let i = 0; i < 10; i++) {
      tabsStore.addTab({
        path: `/page/${i}`,
        title: `页面${i}`,
        closable: true
      })
    }
    
    expect(tabsStore.tabs.length).toBe(11)
  })

  it('删除不存在的标签不应出错', () => {
    tabsStore.removeTab('/not-exist')
    
    expect(tabsStore.tabs.length).toBe(1)
  })

  it('设置不存在的激活标签应正常工作', () => {
    tabsStore.setActiveTab('/not-exist')
    
    expect(tabsStore.activeTab).toBe('/not-exist')
  })
})
