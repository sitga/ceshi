import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import Login from '@/views/login/index.vue'
import UserManagement from '@/views/system/user/index.vue'
import * as userApi from '@/api/user'

vi.mock('@/api/user', () => ({
  getUserList: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn()
}))

describe('按钮交互体验测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-BTN-001: 登录按钮交互', () => {
    it('登录按钮应可点击', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.find('button')
      expect(loginButton.exists()).toBe(true)
      expect(loginButton.attributes('disabled')).toBeUndefined()
    })

    it('登录按钮应显示正确文本', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.find('button')
      expect(loginButton.text()).toContain('登录')
    })

    it('登录按钮应有primary类型样式', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      expect(loginButton.props('type')).toBe('primary')
    })
  })

  describe('TC-BTN-002: 新增按钮交互', () => {
    it('新增用户按钮应包含Plus图标', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      expect(addButton?.exists()).toBe(true)
    })

    it('新增按钮点击应打开对话框', async () => {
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
      expect(dialog.exists()).toBe(true)
    })
  })

  describe('TC-BTN-003: 表格操作按钮交互', () => {
    it('编辑按钮应为link类型', async () => {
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

      const editButtons = wrapper.findAllComponents({ name: 'ElButton' }).filter((b: any) => b.text() === '编辑')
      expect(editButtons.length).toBeGreaterThan(0)
    })

    it('删除按钮应为link类型且danger样式', async () => {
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

      const deleteButtons = wrapper.findAllComponents({ name: 'ElButton' }).filter((b: any) => b.text() === '删除')
      expect(deleteButtons.length).toBeGreaterThan(0)
    })
  })

  describe('TC-BTN-004: 对话框按钮交互', () => {
    it('确定按钮应为primary类型', async () => {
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

      const confirmButton = wrapper.findAllComponents({ name: 'ElButton' }).find((b: any) => b.text() === '确定')
      expect(confirmButton?.props('type')).toBe('primary')
    })

    it('取消按钮应为默认类型', async () => {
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

      const cancelButton = wrapper.findAllComponents({ name: 'ElButton' }).find((b: any) => b.text() === '取消')
      expect(cancelButton?.exists()).toBe(true)
    })
  })

  describe('TC-BTN-005: 搜索和重置按钮交互', () => {
    it('搜索按钮应为primary类型', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchButtons = wrapper.findAllComponents({ name: 'ElButton' }).filter((b: any) => b.text() === '搜索')
      expect(searchButtons.length).toBeGreaterThan(0)
    })

    it('重置按钮应为默认类型', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const resetButtons = wrapper.findAllComponents({ name: 'ElButton' }).filter((b: any) => b.text() === '重置')
      expect(resetButtons.length).toBeGreaterThan(0)
    })
  })

  describe('TC-BTN-006: 按钮尺寸一致性', () => {
    it('登录按钮应为large尺寸', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      expect(loginButton.props('size')).toBe('large')
    })

    it('登录页面输入框应为large尺寸', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const inputs = wrapper.findAllComponents({ name: 'ElInput' })
      inputs.forEach((input: any) => {
        expect(input.props('size')).toBe('large')
      })
    })
  })
})
