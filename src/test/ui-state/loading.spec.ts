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

describe('加载态UI测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-LOADING-001: 登录按钮加载态', () => {
    it('登录按钮应支持loading属性', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      expect(loginButton.props('loading')).toBeDefined()
    })

    it('初始状态loading应为false', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      expect(loginButton.props('loading')).toBe(false)
    })
  })

  describe('TC-LOADING-002: 表格加载态', () => {
    it('表格应支持v-loading指令', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.props('vLoading')).toBeDefined()
    })

    it('数据加载时应显示loading', async () => {
      vi.mocked(userApi.getUserList).mockImplementation(() => new Promise(() => {}))

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.props('loading')).toBe(true)
    })

    it('数据加载完成后应隐藏loading', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.props('loading')).toBe(false)
    })
  })

  describe('TC-LOADING-003: 提交按钮加载态', () => {
    it('提交按钮应支持loading属性', async () => {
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
      expect(confirmButton?.props('loading')).toBeDefined()
    })

    it('提交时按钮应显示loading', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })
      vi.mocked(userApi.createUser).mockImplementation(() => new Promise(() => {}))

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
      await usernameInput.setValue('newuser')

      const confirmButton = wrapper.findAllComponents({ name: 'ElButton' }).find((b: any) => b.text() === '确定')
      await confirmButton?.trigger('click')

      expect(confirmButton?.props('loading')).toBe(true)
    })
  })
})
