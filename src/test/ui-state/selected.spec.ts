import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import { useTabsStore } from '@/store'
import Tabs from '@/layouts/Tabs.vue'
import Sidebar from '@/layouts/Sidebar.vue'

describe('选中态UI测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-SELECTED-001: 标签页选中态', () => {
    it('标签页应支持active状态', async () => {
      const tabsStore = useTabsStore()
      tabsStore.addTab({ path: '/test', title: '测试', closable: true })

      const wrapper = mount(Tabs, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const tabItems = wrapper.findAll('.tab-item')
      expect(tabItems.length).toBeGreaterThan(0)
    })

    it('当前激活标签应有active类', async () => {
      const tabsStore = useTabsStore()
      tabsStore.addTab({ path: '/test', title: '测试', closable: true })
      tabsStore.setActiveTab('/test')

      const wrapper = mount(Tabs, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const activeTab = wrapper.find('.tab-item.active')
      expect(activeTab.exists()).toBe(true)
    })
  })

  describe('TC-SELECTED-002: 菜单选中态', () => {
    it('侧边栏菜单应支持active状态', async () => {
      const wrapper = mount(Sidebar, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const menu = wrapper.findComponent({ name: 'ElMenu' })
      expect(menu.props('defaultActive')).toBeDefined()
    })

    it('当前路由对应的菜单项应高亮', async () => {
      const wrapper = mount(Sidebar, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const menu = wrapper.findComponent({ name: 'ElMenu' })
      expect(menu.props('activeTextColor')).toBe('#409eff')
    })
  })

  describe('TC-SELECTED-003: 单选按钮选中态', () => {
    it('状态单选按钮组应支持选中状态', async () => {
      const wrapper = mount({
        template: `
          <el-radio-group v-model="status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        `,
        data() {
          return { status: 1 }
        }
      }, {
        global: {
          plugins: [ElementPlus]
        }
      })

      const radioGroup = wrapper.findComponent({ name: 'ElRadioGroup' })
      expect(radioGroup.props('modelValue')).toBe(1)
    })
  })

  describe('TC-SELECTED-004: 分页选中态', () => {
    it('分页应支持当前页高亮', async () => {
      const wrapper = mount({
        template: `
          <el-pagination
            v-model:current-page="currentPage"
            :total="100"
            :page-size="10"
          />
        `,
        data() {
          return { currentPage: 1 }
        }
      }, {
        global: {
          plugins: [ElementPlus]
        }
      })

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      expect(pagination.props('currentPage')).toBe(1)
    })
  })
})
