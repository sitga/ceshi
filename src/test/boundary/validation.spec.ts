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

describe('边界场景测试 - 表单验证', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-BOUNDARY-001: 空输入验证', () => {
    it('登录表单用户名空值应触发验证', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      await usernameInput.setValue('')
      await usernameInput.trigger('blur')
      await flushPromises()

      const form = wrapper.findComponent({ name: 'ElForm' })
      const validateResult = await form.vm.validate().catch(() => false)
      expect(validateResult).toBe(false)
    })

    it('登录表单密码空值应触发验证', async () => {
      const wrapper = mount(Login, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })

      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await passwordInput.setValue('')
      await passwordInput.trigger('blur')
      await flushPromises()

      const form = wrapper.findComponent({ name: 'ElForm' })
      const validateResult = await form.vm.validate().catch(() => false)
      expect(validateResult).toBe(false)
    })

    it('用户表单用户名为空应触发验证', async () => {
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
      await usernameInput.setValue('')
      await usernameInput.trigger('blur')
      await flushPromises()

      const form = wrapper.findComponent({ name: 'ElForm' })
      const rules = form.props('rules')
      expect(rules.username).toBeDefined()
      expect(rules.username[0].required).toBe(true)
    })
  })

  describe('TC-BOUNDARY-002: 超长文本验证', () => {
    it('用户名超长文本应能输入', async () => {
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
      const longText = 'a'.repeat(100)
      await usernameInput.setValue(longText)

      expect((usernameInput.element as HTMLInputElement).value).toBe(longText)
    })

    it('昵称超长文本应能输入', async () => {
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
      const longText = '测'.repeat(50)
      await nicknameInput.setValue(longText)

      expect((nicknameInput.element as HTMLInputElement).value).toBe(longText)
    })

    it('邮箱超长文本应能输入', async () => {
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
      const longEmail = 'a'.repeat(50) + '@example.com'
      await emailInput.setValue(longEmail)

      expect((emailInput.element as HTMLInputElement).value).toBe(longEmail)
    })

    it('描述文本域应支持多行超长文本', async () => {
      const wrapper = mount({
        template: `
          <el-input
            v-model="description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述"
          />
        `,
        data() {
          return { description: '' }
        }
      }, {
        global: {
          plugins: [ElementPlus]
        }
      })

      const textarea = wrapper.find('textarea')
      const longText = '这是一段很长的描述\n'.repeat(20)
      await textarea.setValue(longText)

      expect((textarea.element as HTMLTextAreaElement).value).toBe(longText)
    })
  })

  describe('TC-BOUNDARY-003: 特殊字符验证', () => {
    it('用户名应支持特殊字符', async () => {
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
      const specialChars = 'user@#$%^&*()'
      await usernameInput.setValue(specialChars)

      expect((usernameInput.element as HTMLInputElement).value).toBe(specialChars)
    })

    it('搜索框应支持特殊字符', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchInput = wrapper.find('input[placeholder="搜索用户名/昵称"]')
      const specialChars = 'test<script>alert(1)</script>'
      await searchInput.setValue(specialChars)

      expect((searchInput.element as HTMLInputElement).value).toBe(specialChars)
    })
  })

  describe('TC-BOUNDARY-004: 边界数值验证', () => {
    it('分页页码应为正整数', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      expect(pagination.props('currentPage')).toBeGreaterThanOrEqual(1)
    })

    it('分页每页条数应为有效值', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      const pageSizes = pagination.props('pageSizes')
      expect(pageSizes).toContain(10)
      expect(pageSizes).toContain(20)
      expect(pageSizes).toContain(50)
    })
  })
})
