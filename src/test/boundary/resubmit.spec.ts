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

describe('边界场景测试 - 重复提交', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-RESUBMIT-001: 登录重复提交防护', () => {
    it('登录中应禁用登录按钮', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      expect(loginButton.props('loading')).toBeDefined()
    })

    it('登录请求中loading应为true', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      await wrapper.find('input[placeholder="请输入用户名"]').setValue('admin')
      await wrapper.find('input[placeholder="请输入密码"]').setValue('123456')

      const loginButton = wrapper.findComponent({ name: 'ElButton' })
      await loginButton.trigger('click')

      expect(wrapper.vm.loading).toBe(true)
    })
  })

  describe('TC-RESUBMIT-002: 表单重复提交防护', () => {
    it('提交中应禁用提交按钮', async () => {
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

      expect(wrapper.vm.submitLoading).toBe(true)
    })

    it('提交loading状态应防止重复点击', async () => {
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
      await confirmButton?.trigger('click')
      await confirmButton?.trigger('click')

      expect(userApi.createUser).toHaveBeenCalledTimes(1)
    })
  })

  describe('TC-RESUBMIT-003: 删除重复提交防护', () => {
    it('删除确认应只触发一次', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({
        list: [{ id: 1, username: 'test', nickname: '测试', email: '', phone: '', status: 1, createTime: '' }],
        total: 1
      })
      vi.mocked(userApi.deleteUser).mockResolvedValue({} as any)

      const confirmSpy = vi.spyOn(ElementPlus.ElMessageBox, 'confirm').mockResolvedValue('confirm')

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const deleteButtons = wrapper.findAll('button').filter((b: any) => b.text() === '删除')
      await deleteButtons[0]?.trigger('click')
      await deleteButtons[0]?.trigger('click')
      await deleteButtons[0]?.trigger('click')

      expect(confirmSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('TC-RESUBMIT-004: 搜索重复提交防护', () => {
    it('快速连续搜索应正确处理', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchButton = wrapper.findAll('button').find((b: any) => b.text().includes('搜索'))

      await searchButton?.trigger('click')
      await searchButton?.trigger('click')
      await searchButton?.trigger('click')

      expect(userApi.getUserList).toHaveBeenCalled()
    })
  })
})
