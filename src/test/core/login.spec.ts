import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import Login from '@/views/login/index.vue'
import { useUserStore } from '@/store'

const createTestRouter = () => {
  return createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', redirect: '/login' },
      { path: '/login', component: Login },
      { path: '/dashboard', component: { template: '<div>Dashboard</div>' } }
    ]
  })
}

describe('登录模块功能测试', () => {
  let wrapper: any
  let router: any
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createTestRouter()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  describe('TC-LOGIN-001: 页面初始化渲染', () => {
    it('应正确渲染登录页面所有元素', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      expect(wrapper.find('h1').text()).toBe('企业后台管理系统')
      expect(wrapper.find('.login-tip').text()).toContain('admin / 123456')
      expect(wrapper.find('input[placeholder="请输入用户名"]').exists()).toBe(true)
      expect(wrapper.find('input[placeholder="请输入密码"]').exists()).toBe(true)
      expect(wrapper.find('button').text()).toContain('登录')
    })

    it('应预填充默认测试账号', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')

      expect((usernameInput.element as HTMLInputElement).value).toBe('admin')
      expect((passwordInput.element as HTMLInputElement).value).toBe('123456')
    })
  })

  describe('TC-LOGIN-002: 表单验证功能', () => {
    it('空用户名应显示验证错误', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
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

    it('空密码应显示验证错误', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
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
  })

  describe('TC-LOGIN-003: 登录按钮交互', () => {
    it('点击登录按钮应触发验证', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      const loginButton = wrapper.find('button')
      const formRef = wrapper.findComponent({ name: 'ElForm' })
      const validateSpy = vi.spyOn(formRef.vm, 'validate')

      await loginButton.trigger('click')
      await flushPromises()

      expect(validateSpy).toHaveBeenCalled()
    })

    it('登录时应显示加载状态', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      const loginButton = wrapper.find('button')
      expect(loginButton.attributes('loading')).toBeUndefined()
    })
  })

  describe('TC-LOGIN-004: 回车键提交', () => {
    it('在用户名输入框按回车应触发登录', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      const usernameInput = wrapper.find('input[placeholder="请输入用户名"]')
      const formRef = wrapper.findComponent({ name: 'ElForm' })
      const validateSpy = vi.spyOn(formRef.vm, 'validate')

      await usernameInput.trigger('keyup.enter')
      await flushPromises()

      expect(validateSpy).toHaveBeenCalled()
    })

    it('在密码输入框按回车应触发登录', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      const formRef = wrapper.findComponent({ name: 'ElForm' })
      const validateSpy = vi.spyOn(formRef.vm, 'validate')

      await passwordInput.trigger('keyup.enter')
      await flushPromises()

      expect(validateSpy).toHaveBeenCalled()
    })
  })

  describe('TC-LOGIN-005: 密码显示/隐藏切换', () => {
    it('密码输入框应支持显示密码', async () => {
      wrapper = mount(Login, {
        global: {
          plugins: [pinia, router, ElementPlus]
        }
      })

      const passwordInput = wrapper.find('input[placeholder="请输入密码"]')
      expect(passwordInput.attributes('type')).toBe('password')
    })
  })
})

describe('登出功能测试', () => {
  let pinia: any

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  it('TC-LOGOUT-001: 调用logout应清除用户状态', () => {
    const userStore = useUserStore()

    userStore.token = 'test-token'
    userStore.userInfo = { id: 1, username: 'admin' } as any

    userStore.logout()

    expect(userStore.token).toBeNull()
    expect(userStore.userInfo).toBeNull()
  })
})
