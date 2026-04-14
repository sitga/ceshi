import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import UserManagement from '@/views/system/user/index.vue'
import RoleManagement from '@/views/system/role/index.vue'
import MenuManagement from '@/views/system/menu/index.vue'
import * as userApi from '@/api/user'
import * as roleApi from '@/api/role'
import * as menuApi from '@/api/menu'

vi.mock('@/api/user', () => ({
  getUserList: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn()
}))

vi.mock('@/api/role', () => ({
  getRoleList: vi.fn()
}))

vi.mock('@/api/menu', () => ({
  getMenuList: vi.fn()
}))

describe('弹层交互体验测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-DIALOG-001: 用户管理对话框', () => {
    it('新增用户对话框应有正确标题', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.props('title')).toBe('新增用户')
    })

    it('编辑用户对话框应有正确标题', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({
        list: [{ id: 1, username: 'test', nickname: '测试', email: '', phone: '', status: 1, createTime: '' }],
        total: 1
      })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const editButtons = wrapper.findAll('button').filter((b: any) => b.text() === '编辑')
      await editButtons[0]?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.props('title')).toBe('编辑用户')
    })

    it('对话框宽度应为500px', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.props('width')).toBe('500px')
    })

    it('对话框应包含确定和取消按钮', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      const buttons = wrapper.findAll('button')
      const hasConfirm = buttons.some((b: any) => b.text() === '确定')
      const hasCancel = buttons.some((b: any) => b.text() === '取消')
      expect(hasConfirm).toBe(true)
      expect(hasCancel).toBe(true)
    })
  })

  describe('TC-DIALOG-002: 角色管理对话框', () => {
    it('新增角色对话框应有正确标题', async () => {
      vi.mocked(roleApi.getRoleList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增角色'))
      await addButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.props('title')).toBe('新增角色')
    })

    it('角色对话框应包含角色标识输入', async () => {
      vi.mocked(roleApi.getRoleList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(RoleManagement, {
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

    it('角色对话框应包含角色名称输入', async () => {
      vi.mocked(roleApi.getRoleList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(RoleManagement, {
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

    it('角色对话框应包含描述文本域', async () => {
      vi.mocked(roleApi.getRoleList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(RoleManagement, {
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
  })

  describe('TC-DIALOG-003: 菜单管理对话框', () => {
    it('新增菜单对话框应有正确标题', async () => {
      vi.mocked(menuApi.getMenuList).mockResolvedValue([])

      const wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增菜单'))
      await addButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.props('title')).toBe('新增菜单')
    })

    it('菜单对话框应包含上级菜单选择器', async () => {
      vi.mocked(menuApi.getMenuList).mockResolvedValue([])

      const wrapper = mount(MenuManagement, {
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

    it('菜单对话框应包含菜单名称输入', async () => {
      vi.mocked(menuApi.getMenuList).mockResolvedValue([])

      const wrapper = mount(MenuManagement, {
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

    it('菜单对话框应包含路由路径输入', async () => {
      vi.mocked(menuApi.getMenuList).mockResolvedValue([])

      const wrapper = mount(MenuManagement, {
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
  })

  describe('TC-DIALOG-004: 对话框关闭行为', () => {
    it('点击取消应关闭对话框', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      const cancelButton = wrapper.findAll('button').find((b: any) => b.text() === '取消')
      await cancelButton?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.props('modelValue')).toBe(false)
    })
  })

  describe('TC-DIALOG-005: 表单标签对齐', () => {
    it('用户表单标签应为右对齐', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      const form = wrapper.findComponent({ name: 'ElForm' })
      expect(form.props('labelWidth')).toBe('80px')
    })
  })
})
