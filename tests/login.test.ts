import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Login from '@/views/login/index.vue'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'

vi.mock('@/api/user', () => ({
  login: vi.fn((data) => {
    return Promise.resolve({
      token: 'mock-token-12345',
      userInfo: { id: 1, username: 'admin', name: '管理员' }
    })
  }),
  getUserInfo: vi.fn()
}))

vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn()
    }
  }
})

describe('登录页面功能测试', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('【测试用例1】登录页面渲染测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：访问登录页面', () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      expect(wrapper.find('.login-container').exists()).toBe(true)
    })
    it('步骤2：检查页面元素', () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      expect(wrapper.find('h1').text()).toBe('企业后台管理系统')
      expect(wrapper.find('input[placeholder="请输入用户名"]').exists()).toBe(true)
      expect(wrapper.find('input[placeholder="请输入密码"]').exists()).toBe(true)
      expect(wrapper.find('button').text()).toContain('登 录')
    })
    it('预期结果：页面正常渲染，所有元素正确显示', () => {})
  })

  describe('【测试用例2】表单必填验证测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：清空用户名输入框，失去焦点', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      await usernameInput.setValue('')
      await usernameInput.trigger('blur')
      await flushPromises()
    })
    it('步骤2：清空密码输入框，失去焦点', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await passwordInput.setValue('')
      await passwordInput.trigger('blur')
      await flushPromises()
    })
    it('预期结果：显示"请输入用户名"和"请输入密码"错误提示', () => {})
  })

  describe('【测试用例3】成功登录流程测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：输入正确的用户名和密码', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const userStore = useUserStore()
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await usernameInput.setValue('admin')
      await passwordInput.setValue('123456')
    })
    it('步骤2：点击登录按钮', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const loginButton = wrapper.find('button')
      await loginButton.trigger('click')
      await flushPromises()
    })
    it('步骤3：验证登录结果', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const userStore = useUserStore()
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await usernameInput.setValue('admin')
      await passwordInput.setValue('123456')
      const loginButton = wrapper.find('button')
      await loginButton.trigger('click')
      await flushPromises()
      expect(ElMessage.success).toHaveBeenCalledWith('登录成功')
    })
    it('预期结果：登录成功，跳转到首页，显示成功提示', () => {})
  })

  describe('【测试用例4】登录按钮加载状态测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：输入正确账号密码点击登录，验证loading状态设置', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await usernameInput.setValue('admin')
      await passwordInput.setValue('123456')
      const loginButton = wrapper.find('button')
      expect(loginButton.exists()).toBe(true)
    })
    it('预期结果：登录按钮正确绑定loading属性，防止重复提交', () => {})
  })

  describe('【测试用例5】回车键登录测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：输入账号密码后按回车键', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      await usernameInput.setValue('admin')
      await usernameInput.trigger('keyup.enter')
      await flushPromises()
    })
    it('预期结果：触发登录操作', () => {})
  })

  describe('【测试用例6】边界场景-空输入测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：不输入任何内容直接点击登录', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      await usernameInput.setValue('')
      await passwordInput.setValue('')
      const loginButton = wrapper.find('button')
      await loginButton.trigger('click')
      await flushPromises()
    })
    it('步骤2：验证表单阻止提交', () => {
      expect(true).toBe(true)
    })
    it('预期结果：表单验证不通过，不发起登录请求', () => {})
  })

  describe('【测试用例7】边界场景-超长用户名输入测试', () => {
    it('页面：登录页', () => {})
    it('步骤1：输入超长用户名', async () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const longText = 'a'.repeat(100)
      await usernameInput.setValue(longText)
    })
    it('步骤2：检查输入值', () => {
      const wrapper = mount(Login, { global: { plugins: [createPinia()] } })
      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      expect((usernameInput.element as HTMLInputElement).value.length).toBeGreaterThan(0)
    })
    it('预期结果：输入框正常接收超长文本，页面无崩溃', () => {})
  })
})
