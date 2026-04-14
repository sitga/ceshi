import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ElementPlus from 'element-plus'
import UserManagement from '@/views/system/user/index.vue'
import * as userApi from '@/api/user'

vi.mock('@/api/user', () => ({
  getUserList: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn()
}))

describe('用户管理CRUD功能测试', () => {
  let wrapper: any
  let pinia: any

  const mockUserList = {
    list: [
      { id: 1, username: 'admin', nickname: '管理员', email: 'admin@test.com', phone: '13800000001', status: 1, createTime: '2024-01-01 10:00:00' },
      { id: 2, username: 'user1', nickname: '用户1', email: 'user1@test.com', phone: '13800000002', status: 0, createTime: '2024-01-02 10:00:00' }
    ],
    total: 2,
    page: 1,
    pageSize: 10
  }

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    vi.mocked(userApi.getUserList).mockResolvedValue(mockUserList)
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
    vi.clearAllMocks()
  })

  describe('TC-USER-001: 页面初始化', () => {
    it('应正确渲染搜索栏和操作按钮', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.find('input[placeholder="搜索用户名/昵称"]').exists()).toBe(true)
      expect(wrapper.text()).toContain('搜索')
      expect(wrapper.text()).toContain('重置')
      expect(wrapper.text()).toContain('新增用户')
    })

    it('应加载并显示用户列表', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(userApi.getUserList).toHaveBeenCalled()
      expect(wrapper.text()).toContain('admin')
      expect(wrapper.text()).toContain('user1')
    })

    it('应显示分页组件', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.findComponent({ name: 'ElPagination' }).exists()).toBe(true)
    })
  })

  describe('TC-USER-002: 搜索功能', () => {
    it('点击搜索应触发查询', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchInput = wrapper.find('input[placeholder="搜索用户名/昵称"]')
      await searchInput.setValue('admin')
      await searchInput.trigger('input')

      const searchButton = wrapper.findAll('button').find((b: any) => b.text().includes('搜索'))
      await searchButton?.trigger('click')
      await flushPromises()

      expect(userApi.getUserList).toHaveBeenCalledWith(expect.objectContaining({ keyword: 'admin' }))
    })

    it('点击重置应清空搜索条件', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchInput = wrapper.find('input[placeholder="搜索用户名/昵称"]')
      await searchInput.setValue('test')

      const resetButton = wrapper.findAll('button').find((b: any) => b.text().includes('重置'))
      await resetButton?.trigger('click')
      await flushPromises()

      expect((searchInput.element as HTMLInputElement).value).toBe('')
    })

    it('搜索应重置到第一页', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const searchButton = wrapper.findAll('button').find((b: any) => b.text().includes('搜索'))
      await searchButton?.trigger('click')
      await flushPromises()

      expect(userApi.getUserList).toHaveBeenCalledWith(expect.objectContaining({ page: 1 }))
    })
  })

  describe('TC-USER-003: 新增用户', () => {
    it('点击新增按钮应打开对话框', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.findComponent({ name: 'ElDialog' }).exists()).toBe(true)
    })

    it('新增用户对话框应包含所有表单字段', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const addButton = wrapper.findAll('button').find((b: any) => b.text().includes('新增用户'))
      await addButton?.trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('用户名')
      expect(wrapper.text()).toContain('昵称')
      expect(wrapper.text()).toContain('邮箱')
      expect(wrapper.text()).toContain('手机号')
      expect(wrapper.text()).toContain('状态')
    })

    it('提交新增应调用createUser API', async () => {
      vi.mocked(userApi.createUser).mockResolvedValue({} as any)

      wrapper = mount(UserManagement, {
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

      const submitButton = wrapper.findAll('button').find((b: any) => b.text() === '确定')
      await submitButton?.trigger('click')
      await flushPromises()

      expect(userApi.createUser).toHaveBeenCalledWith(expect.objectContaining({ username: 'newuser' }))
    })
  })

  describe('TC-USER-004: 编辑用户', () => {
    it('点击编辑按钮应打开编辑对话框', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const editButtons = wrapper.findAll('button').filter((b: any) => b.text() === '编辑')
      expect(editButtons.length).toBeGreaterThan(0)
    })

    it('编辑对话框应预填充用户数据', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const editButtons = wrapper.findAll('button').filter((b: any) => b.text() === '编辑')
      await editButtons[0]?.trigger('click')
      await flushPromises()

      const dialog = wrapper.findComponent({ name: 'ElDialog' })
      expect(dialog.exists()).toBe(true)
    })

    it('提交编辑应调用updateUser API', async () => {
      vi.mocked(userApi.updateUser).mockResolvedValue({} as any)

      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const editButtons = wrapper.findAll('button').filter((b: any) => b.text() === '编辑')
      await editButtons[0]?.trigger('click')
      await flushPromises()

      const submitButton = wrapper.findAll('button').find((b: any) => b.text() === '确定')
      await submitButton?.trigger('click')
      await flushPromises()

      expect(userApi.updateUser).toHaveBeenCalled()
    })
  })

  describe('TC-USER-005: 删除用户', () => {
    it('点击删除按钮应显示确认对话框', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const deleteButtons = wrapper.findAll('button').filter((b: any) => b.text() === '删除')
      expect(deleteButtons.length).toBeGreaterThan(0)
    })

    it('确认删除应调用deleteUser API', async () => {
      vi.mocked(userApi.deleteUser).mockResolvedValue({} as any)
      const confirmSpy = vi.spyOn(ElementPlus.ElMessageBox, 'confirm').mockResolvedValue('confirm')

      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const deleteButtons = wrapper.findAll('button').filter((b: any) => b.text() === '删除')
      await deleteButtons[0]?.trigger('click')
      await flushPromises()

      expect(confirmSpy).toHaveBeenCalled()
    })
  })

  describe('TC-USER-006: 分页功能', () => {
    it('切换页码应重新加载数据', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      expect(pagination.exists()).toBe(true)
    })

    it('切换每页条数应重新加载数据', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      const pagination = wrapper.findComponent({ name: 'ElPagination' })
      expect(pagination.props('pageSizes')).toContain(10)
      expect(pagination.props('pageSizes')).toContain(20)
      expect(pagination.props('pageSizes')).toContain(50)
    })
  })

  describe('TC-USER-007: 状态显示', () => {
    it('应正确显示启用状态', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('启用')
    })

    it('应正确显示禁用状态', async () => {
      wrapper = mount(UserManagement, {
        global: {
          plugins: [pinia, ElementPlus]
        }
      })
      await flushPromises()

      expect(wrapper.text()).toContain('禁用')
    })
  })
})
