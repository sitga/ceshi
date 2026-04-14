import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import RoleManagement from '@/views/system/role/index.vue'
import * as roleApi from '@/api/role'

vi.mock('@/api/role', () => ({
  getRoleList: vi.fn()
}))

describe('角色管理功能测试', () => {
  let wrapper: any
  let pinia: any

  const mockRoleList = {
    list: [
      { id: 1, name: 'admin', label: '超级管理员', description: '拥有所有权限', status: 1, createTime: '2024-01-01' },
      { id: 2, name: 'user', label: '普通用户', description: '基础权限', status: 1, createTime: '2024-01-02' },
      { id: 3, name: 'visitor', label: '访客', description: '仅查看权限', status: 0, createTime: '2024-01-03' }
    ],
    total: 3
  }

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.mocked(roleApi.getRoleList).mockResolvedValue(mockRoleList)
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
    vi.clearAllMocks()
  })

  describe('TC-ROLE-001: 页面初始化', () => {
    it('应正确渲染页面标题和操作按钮', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('新增角色')
    })

    it('应加载并显示角色列表', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(roleApi.getRoleList).toHaveBeenCalled()
      expect(wrapper.text()).toContain('超级管理员')
      expect(wrapper.text()).toContain('普通用户')
      expect(wrapper.text()).toContain('访客')
    })

    it('应显示表格列：ID、角色标识、角色名称、描述、状态、创建时间、操作', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.exists()).toBe(true)

      const columns = wrapper.findAllComponents({ name: 'ElTableColumn' })
      expect(columns.length).toBeGreaterThanOrEqual(6)
    })
  })

  describe('TC-ROLE-002: 角色列表展示', () => {
    it('应正确显示角色标识', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('admin')
      expect(wrapper.text()).toContain('user')
    })

    it('应正确显示状态标签', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('启用')
      expect(wrapper.text()).toContain('禁用')
    })

    it('应显示操作按钮：编辑、权限、删除', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('编辑')
      expect(wrapper.text()).toContain('权限')
      expect(wrapper.text()).toContain('删除')
    })
  })

  describe('TC-ROLE-003: 新增角色对话框', () => {
    it('点击新增按钮应打开对话框', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增角色'))
      await addButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.exists()).toBe(true)
      expect(dialog.props('modelValue')).toBe(true)
    })

    it('对话框应包含角色标识输入框', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增角色'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('角色标识')
    })

    it('对话框应包含角色名称输入框', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增角色'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('角色名称')
    })

    it('对话框应包含描述文本域', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增角色'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('描述')
    })

    it('对话框应包含确定和取消按钮', async () => {
      wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增角色'))
      await addButton?.trigger('click')
      await flushPromises()

      const buttons = wrapper.findAll('button')
      const hasConfirm = buttons.some((b: any) => b.text() === '确定')
      const hasCancel = buttons.some((b: any) => b.text() === '取消')
      expect(hasConfirm).toBe(true)
      expect(hasCancel).toBe(true)
    })
  })

  describe('TC-ROLE-004: 表格交互', () => {
    it('表格应支持边框和斑马纹', async () => {
      wrapper = mount(RoleManagement, {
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
})
