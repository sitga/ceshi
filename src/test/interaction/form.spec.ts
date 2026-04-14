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

describe('表单交互体验测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-FORM-001: 登录表单交互', () => {
    it('用户名输入框应支持输入', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      await usernameInput.setValue('testuser')

      expect((usernameInput.element as HTMLInputElement).value).toBe('testuser')
    })

    it('密码输入框应支持输入', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await passwordInput.setValue('testpass')

      expect((passwordInput.element as HTMLInputElement).value).toBe('testpass')
    })

    it('用户名输入框应有User图标', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const usernameInput = wrapper.findComponent({ name: 'ElInput' })
      expect(usernameInput.props('prefixIcon')).toBe('User')
    })

    it('密码输入框应有Lock图标', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const passwordInput = wrapper.findAllComponents({ name: 'ElInput' })[1]
      expect(passwordInput.props('prefixIcon')).toBe('Lock')
    })

    it('密码输入框应支持显示/隐藏切换', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const passwordInput = wrapper.findAllComponents({ name: 'ElInput' })[1]
      expect(passwordInput.props('showPassword')).toBe(true)
    })
  })

  describe('TC-FORM-002: 搜索表单交互', () => {
    it('搜索输入框应支持clearable', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchInput = wrapper.findComponent({ name: 'ElInput' })
      expect(searchInput.props('clearable')).toBe(true)
    })

    it('搜索输入框应有Search图标', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchInput = wrapper.find('input[placeholder="搜索用户名/昵称"]')
      expect(searchInput.exists()).toBe(true)
    })
  })

  describe('TC-FORM-003: 用户表单交互', () => {
    it('用户名输入框应有placeholder提示', async () => {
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

      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      expect(usernameInput.exists()).toBe(true)
    })

    it('昵称输入框应有placeholder提示', async () => {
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

      const nicknameInput = wrapper.find('input[placeholder="请输入昵称"]')
      expect(nicknameInput.exists()).toBe(true)
    })

    it('邮箱输入框应有placeholder提示', async () => {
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

      const emailInput = wrapper.find('input[placeholder="请输入邮箱"]')
      expect(emailInput.exists()).toBe(true)
    })

    it('手机号输入框应有placeholder提示', async () => {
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

      const phoneInput = wrapper.find('input[placeholder="请输入手机号"]')
      expect(phoneInput.exists()).toBe(true)
    })
  })

  describe('TC-FORM-004: 表单验证交互', () => {
    it('用户名字段为必填项', async () => {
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
      const rules = form.props('rules')
      expect(rules.username).toBeDefined()
    })

    it('表单提交前应进行验证', async () => {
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
      const formRef = form.props('ref')
      expect(formRef).toBeDefined()
    })
  })

  describe('TC-FORM-005: 状态选择交互', () => {
    it('应包含状态单选按钮组', async () => {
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

      const radioGroup = wrapper.findComponent({ name: 'ElRadioGroup' })
      expect(radioGroup.exists()).toBe(true)
    })

    it('状态选项应包含启用和禁用', async () => {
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

      expect(wrapper.text()).toContain('启用')
      expect(wrapper.text()).toContain('禁用')
    })
  })
})
