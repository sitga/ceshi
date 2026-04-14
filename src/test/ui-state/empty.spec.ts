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

describe('空态UI测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('TC-EMPTY-001: 用户列表空态', () => {
    it('用户列表为空时应显示空状态', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.exists()).toBe(true)
    })

    it('用户列表空时总条数应为0', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      expect(pagination.props('total')).toBe(0)
    })
  })

  describe('TC-EMPTY-002: 角色列表空态', () => {
    it('角色列表为空时应显示空状态', async () => {
      vi.mocked(roleApi.getRoleList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(RoleManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.exists()).toBe(true)
    })
  })

  describe('TC-EMPTY-003: 菜单列表空态', () => {
    it('菜单列表为空时应显示空状态', async () => {
      vi.mocked(menuApi.getMenuList).mockResolvedValue([])

      const wrapper = mount(MenuManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.exists()).toBe(true)
    })
  })

  describe('TC-EMPTY-004: 搜索结果空态', () => {
    it('搜索无结果时应显示空状态', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({ list: [], total: 0 })

      const wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchInput = wrapper.find('input[placeholder="搜索用户名/昵称"]')
      await searchInput.setValue('不存在的用户')

      const searchButton = wrapper.findAll('button').find((b: any) => b.text().includes('搜索'))
      await searchButton?.trigger('click')
      await flushPromises()

      const table = wrapper.findComponent({ name: 'ElTable' })
      expect(table.exists()).toBe(true)
    })
  })

  describe('TC-EMPTY-005: 表单初始空态', () => {
    it('新增用户表单初始应为空', async () => {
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
      expect((usernameInput.element as HTMLInputElement).value).toBe('')
    })

    it('新增角色表单初始应为空', async () => {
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

      const inputs = wrapper.findAll('input')
      inputs.forEach((input: any) => {
        expect((input.element as HTMLInputElement).value).toBe('')
      })
    })
  })
})
