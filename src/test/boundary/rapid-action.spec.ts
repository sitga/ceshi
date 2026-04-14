import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import { useTabsStore } from '@/store'
import Tabs from '@/layouts/Tabs.vue'

describe('边界场景测试 - 快速操作', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-RAPID-001: 快速切换标签页', () => {
    it('快速切换标签页应正确处理', async () => {
      const tabsStore = useTabsStore()
      tabsStore.addTab({ path: '/tab1', title: '标签1', closable: true })
      tabsStore.addTab({ path: '/tab2', title: '标签2', closable: true })
      tabsStore.addTab({ path: '/tab3', title: '标签3', closable: true })

      const wrapper = mount(Tabs, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      tabsStore.setActiveTab('/tab1')
      tabsStore.setActiveTab('/tab2')
      tabsStore.setActiveTab('/tab3')
      tabsStore.setActiveTab('/tab1')
      tabsStore.setActiveTab('/tab2')

      expect(tabsStore.activeTab).toBe('/tab2')
    })

    it('快速添加相同标签页不应重复', async () => {
      const tabsStore = useTabsStore()

      tabsStore.addTab({ path: '/test', title: '测试', closable: true })
      tabsStore.addTab({ path: '/test', title: '测试', closable: true })
      tabsStore.addTab({ path: '/test', title: '测试', closable: true })

      const testTabs = tabsStore.tabs.filter(t => t.path === '/test')
      expect(testTabs.length).toBe(1)
    })
  })

  describe('TC-RAPID-002: 快速关闭标签页', () => {
    it('快速关闭多个标签页应正确处理', async () => {
      const tabsStore = useTabsStore()
      tabsStore.addTab({ path: '/tab1', title: '标签1', closable: true })
      tabsStore.addTab({ path: '/tab2', title: '标签2', closable: true })
      tabsStore.addTab({ path: '/tab3', title: '标签3', closable: true })

      tabsStore.removeTab('/tab1')
      tabsStore.removeTab('/tab2')
      tabsStore.removeTab('/tab3')

      expect(tabsStore.tabs.length).toBe(1)
      expect(tabsStore.tabs[0].path).toBe('/dashboard')
    })

    it('关闭不存在的标签页不应报错', async () => {
      const tabsStore = useTabsStore()

      expect(() => {
        tabsStore.removeTab('/non-existent')
      }).not.toThrow()

      expect(tabsStore.tabs.length).toBe(1)
    })
  })

  describe('TC-RAPID-003: 快速页面切换', () => {
    it('标签页切换应保持状态一致性', async () => {
      const tabsStore = useTabsStore()

      tabsStore.addTab({ path: '/page1', title: '页面1', closable: true })
      expect(tabsStore.activeTab).toBe('/page1')

      tabsStore.addTab({ path: '/page2', title: '页面2', closable: true })
      expect(tabsStore.activeTab).toBe('/page2')

      tabsStore.setActiveTab('/page1')
      expect(tabsStore.activeTab).toBe('/page1')
    })
  })

  describe('TC-RAPID-004: 关闭其他/全部快速操作', () => {
    it('快速关闭其他标签页应保留当前和首页', async () => {
      const tabsStore = useTabsStore()
      tabsStore.addTab({ path: '/tab1', title: '标签1', closable: true })
      tabsStore.addTab({ path: '/tab2', title: '标签2', closable: true })
      tabsStore.addTab({ path: '/tab3', title: '标签3', closable: true })

      tabsStore.setActiveTab('/tab2')
      tabsStore.closeOtherTabs('/tab2')

      expect(tabsStore.tabs.length).toBe(2)
      expect(tabsStore.tabs.find(t => t.path === '/dashboard')).toBeDefined()
      expect(tabsStore.tabs.find(t => t.path === '/tab2')).toBeDefined()
    })

    it('快速关闭全部标签页应只保留首页', async () => {
      const tabsStore = useTabsStore()
      tabsStore.addTab({ path: '/tab1', title: '标签1', closable: true })
      tabsStore.addTab({ path: '/tab2', title: '标签2', closable: true })

      tabsStore.closeAllTabs()
      tabsStore.closeAllTabs()
      tabsStore.closeAllTabs()

      expect(tabsStore.tabs.length).toBe(1)
      expect(tabsStore.tabs[0].path).toBe('/dashboard')
    })
  })
})
