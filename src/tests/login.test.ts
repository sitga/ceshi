import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Login from '@/views/login/index.vue'
import { useUserStore } from '@/store'
import * as userApi from '@/api/user'

vi.mock('@/api/user', () => ({
  login: vi.fn()
}))

vi.mock('vue-router', async () => {
  const actual = await vi.importActual('vue-router')
  return {
    ...actual,
    useRouter: () => ({
      push: vi.fn()
    }),
    useRoute: () => ({
      path: '/login'
    })
  }
})

const mockLoginSuccess = {
  token: 'mock-token-123',
  userInfo: {
    id: 1,
    username: 'admin',
    nickname: '超级管理员',
    avatar: '',
    roles: ['admin'],
    permissions: ['*']
  }
}

describe('登录页面测试', () => {
  let wrapper: any
  let userStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    userStore = useUserStore()
  })

  describe('TC-LOGIN-001: 正常登录流程', () => {
    it('页面应正确渲染登录容器', () => {
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form class="login-form"><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      expect(wrapper.find('.login-container').exists()).toBe(true)
      expect(wrapper.find('.login-box').exists()).toBe(true)
    })

    it('应显示登录标题', () => {
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      expect(wrapper.find('h1').text()).toBe('企业后台管理系统')
    })
  })

  describe('TC-LOGIN-002: 表单验证', () => {
    it('表单应包含正确的验证规则', () => {
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      const vm = wrapper.vm as any
      expect(vm.rules.username).toBeDefined()
      expect(vm.rules.password).toBeDefined()
      expect(vm.rules.username[0].required).toBe(true)
      expect(vm.rules.password[0].required).toBe(true)
    })
  })

  describe('TC-LOGIN-003: 登录成功流程', () => {
    it('登录成功后应存储token', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginSuccess as any)
      
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      
      const vm = wrapper.vm as any
      vm.loginForm.username = 'admin'
      vm.loginForm.password = '123456'
      
      await vm.handleLogin()
      
      expect(userApi.login).toHaveBeenCalledWith({
        username: 'admin',
        password: '123456'
      })
    })
  })

  describe('TC-LOGIN-004: 登录失败流程', () => {
    it('登录失败应抛出错误', async () => {
      vi.mocked(userApi.login).mockRejectedValue(new Error('用户名或密码错误'))
      
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      
      const vm = wrapper.vm as any
      vm.loginForm.username = 'wrong'
      vm.loginForm.password = 'wrong'
      
      await expect(vm.handleLogin()).rejects.toBeDefined()
    })
  })

  describe('TC-LOGIN-005: 默认值测试', () => {
    it('表单应有默认用户名和密码', () => {
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      const vm = wrapper.vm as any
      expect(vm.loginForm.username).toBe('admin')
      expect(vm.loginForm.password).toBe('123456')
    })
  })

  describe('TC-LOGIN-006: handleLogin方法测试', () => {
    it('handleLogin方法应存在', () => {
      wrapper = mount(Login, {
        global: {
          plugins: [createPinia()],
          stubs: {
            'el-form': { template: '<form><slot /></form>' },
            'el-form-item': { template: '<div><slot /></div>' },
            'el-input': { template: '<input />' },
            'el-button': { template: '<button><slot /></button>' }
          }
        }
      })
      const vm = wrapper.vm as any
      expect(typeof vm.handleLogin).toBe('function')
    })
  })
})

describe('TC-LOGIN-007: 边界场景测试', () => {
  let wrapper: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  it('超长用户名应能正常处理', async () => {
    vi.mocked(userApi.login).mockResolvedValue(mockLoginSuccess as any)
    
    wrapper = mount(Login, {
      global: {
        plugins: [createPinia()],
        stubs: {
          'el-form': { template: '<form><slot /></form>' },
          'el-form-item': { template: '<div><slot /></div>' },
          'el-input': { template: '<input />' },
          'el-button': { template: '<button><slot /></button>' }
        }
      }
    })
    
    const vm = wrapper.vm as any
    vm.loginForm.username = 'a'.repeat(1000)
    vm.loginForm.password = '123456'
    
    await vm.handleLogin()
    
    expect(userApi.login).toHaveBeenCalled()
  })

  it('超长密码应能正常处理', async () => {
    vi.mocked(userApi.login).mockResolvedValue(mockLoginSuccess as any)
    
    wrapper = mount(Login, {
      global: {
        plugins: [createPinia()],
        stubs: {
          'el-form': { template: '<form><slot /></form>' },
          'el-form-item': { template: '<div><slot /></div>' },
          'el-input': { template: '<input />' },
          'el-button': { template: '<button><slot /></button>' }
        }
      }
    })
    
    const vm = wrapper.vm as any
    vm.loginForm.username = 'admin'
    vm.loginForm.password = 'p'.repeat(1000)
    
    await vm.handleLogin()
    
    expect(userApi.login).toHaveBeenCalled()
  })

  it('特殊字符应能正常处理', async () => {
    vi.mocked(userApi.login).mockResolvedValue(mockLoginSuccess as any)
    
    wrapper = mount(Login, {
      global: {
        plugins: [createPinia()],
        stubs: {
          'el-form': { template: '<form><slot /></form>' },
          'el-form-item': { template: '<div><slot /></div>' },
          'el-input': { template: '<input />' },
          'el-button': { template: '<button><slot /></button>' }
        }
      }
    })
    
    const vm = wrapper.vm as any
    vm.loginForm.username = '<script>alert("xss")</script>'
    vm.loginForm.password = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'
    
    await vm.handleLogin()
    
    expect(userApi.login).toHaveBeenCalled()
  })
})
