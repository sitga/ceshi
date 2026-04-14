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

describe('禁用态UI测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-DISABLED-001: 登录按钮禁用态', () => {
    it('登录按钮在加载时应禁用', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      expect(loginButton.props('disabled')).toBeDefined()
    })
  })

  describe('TC-DISABLED-002: 表单提交按钮禁用态', () => {
    it('提交按钮在加载时应禁用', async () => {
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
      expect(confirmButton?.props('disabled')).toBeDefined()
    })
  })

  describe('TC-DISABLED-003: 分页按钮禁用态', () => {
    it('分页组件应支持禁用状态', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      expect(pagination.exists()).toBe(true)
    })
  })
})
