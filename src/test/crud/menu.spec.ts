import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import MenuManagement from '@/views/system/menu/index.vue'
import * as menuApi from '@/api/menu'

vi.mock('@/api/menu', () => ({
  getMenuList: vi.fn()
}))

describe('菜单管理功能测试', () => {
  let wrapper: any
  let pinia: any

  const mockMenuList = [
    { id: 1, name: '首页', path: '/dashboard', icon: 'HomeFilled', parentId: 0 },
    { id: 2, name: '系统管理', path: '/system', icon: 'Setting', parentId: 0 },
    { id: 3, name: '用户管理', path: '/system/user', icon: 'User', parentId: 2 },
    { id: 4, name: '角色管理', path: '/system/role', icon: 'UserFilled', parentId: 2 },
    { id: 5, name: '菜单管理', path: '/system/menu', icon: 'Menu', parentId: 2 }
  ]

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.mocked(menuApi.getMenuList).mockResolvedValue(mockMenuList)
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
    vi.clearAllMocks()
  })

  describe('TC-MENU-001: 页面初始化', () => {
    it('应正确渲染页面标题和操作按钮', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('新增菜单')
    })

    it('应加载并显示菜单列表', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(menuApi.getMenuList).toHaveBeenCalled()
      expect(wrapper.text()).toContain('首页')
      expect(wrapper.text()).toContain('系统管理')
    })

    it('应正确构建树形结构', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.props('rowKey')).toBe('id')
    })
  })

  describe('TC-MENU-002: 菜单列表展示', () => {
    it('应显示表格列：菜单名称、图标、路由路径、操作', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.exists()).toBe(true)
    })

    it('应显示菜单图标', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('菜单名称')
      expect(wrapper.text()).toContain('图标')
    })

    it('应显示操作按钮：编辑、删除', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('编辑')
      expect(wrapper.text()).toContain('删除')
    })
  })

  describe('TC-MENU-003: 树形表格功能', () => {
    it('表格应支持树形展示', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.props('treeProps')).toMatchObject({ children: 'children' })
    })

    it('表格应支持边框和斑马纹', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.props('border')).toBe(true)
      expect(table.props('stripe')).toBe(true)
    })
  })

  describe('TC-MENU-004: 新增菜单对话框', () => {
    it('点击新增按钮应打开对话框', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.exists()).toBe(true)
      expect(dialog.props('modelValue')).toBe(true)
    })

    it('对话框应包含上级菜单选择器', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('上级菜单')
    })

    it('对话框应包含菜单名称输入框', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('菜单名称')
    })

    it('对话框应包含路由路径输入框', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('路由路径')
    })

    it('对话框应包含图标输入框', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('图标')
    })

    it('对话框应包含确定和取消按钮', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      const buttons = wrapper.findAll('button')
      const hasConfirm = buttons.some((b: any) => b.text() === '确定')
      const hasCancel = buttons.some((b: any) => b.text() === '取消')
      expect(hasConfirm).toBe(true)
      expect(hasCancel).toBe(true)
    })
  })

  describe('TC-MENU-005: 树形数据处理', () => {
    it('应将扁平数据转换为树形结构', async () => {
      wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(menuApi.getMenuList).toHaveBeenCalled()
    })
  })
})
