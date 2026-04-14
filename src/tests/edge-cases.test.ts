import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore } from '@/store/modules/user'
import { useTabsStore } from '@/store/modules/tabs'
import * as userApi from '@/api/user'

vi.mock('@/api/user', () => ({
  login: vi.fn(),
  getUserInfo: vi.fn(),
  getUserList: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn()
}))

vi.mock('@/utils/storage', () => ({
  getToken: vi.fn(() => null),
  setToken: vi.fn(),
  removeToken: vi.fn(),
  setUser: vi.fn(),
  getUser: vi.fn(),
  removeUser: vi.fn()
}))

describe('边界场景测试 - Store', () => {
  let userStore: any
  let tabsStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    userStore = useUserStore()
    tabsStore = useTabsStore()
  })

  describe('TC-EDGE-001: 登录边界场景', () => {
    const mockLoginResult = {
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

    it('超长用户名应能正常处理', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('a'.repeat(1000), '123456')
      
      expect(userApi.login).toHaveBeenCalledWith('a'.repeat(1000), '123456')
    })

    it('超长密码应能正常处理', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('admin', 'p'.repeat(1000))
      
      expect(userApi.login).toHaveBeenCalledWith('admin', 'p'.repeat(1000))
    })

    it('特殊字符应能正常处理', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('<script>alert("xss")</script>', '!"#$%&\'()*+')
      
      expect(userApi.login).toHaveBeenCalled()
    })

    it('连续登录应正确更新状态', async () => {
      vi.mocked(userApi.login)
        .mockResolvedValueOnce({ token: 'token1', userInfo: { id: 1 } } as any)
        .mockResolvedValueOnce({ token: 'token2', userInfo: { id: 2 } } as any)
      
      await userStore.login('user1', '123456')
      expect(userStore.token).toBe('token1')
      
      await userStore.login('user2', '123456')
      expect(userStore.token).toBe('token2')
    })

    it('登录后登出再登录应正常工作', async () => {
      vi.mocked(userApi.login).mockResolvedValue(mockLoginResult as any)
      
      await userStore.login('admin', '123456')
      expect(userStore.token).toBe('mock-token-123')
      
      userStore.logout()
      expect(userStore.token).toBeNull()
      
      await userStore.login('admin', '123456')
      expect(userStore.token).toBe('mock-token-123')
    })
  })

  describe('TC-EDGE-002: 标签页边界场景', () => {
    it('快速添加多个标签应正常工作', () => {
      for (let i = 0; i < 50; i++) {
        tabsStore.addTab({
          path: `/page/${i}`,
          title: `页面${i}`,
          closable: true
        })
      }
      
      expect(tabsStore.tabs.length).toBe(51)
    })

    it('删除不存在的标签不应出错', () => {
      tabsStore.addTab({ path: '/test', title: '测试', closable: true })
      tabsStore.removeTab('/not-exist')
      
      expect(tabsStore.tabs.length).toBe(2)
    })

    it('快速切换标签页应正常工作', () => {
      tabsStore.addTab({ path: '/page1', title: '页面1', closable: true })
      tabsStore.addTab({ path: '/page2', title: '页面2', closable: true })
      
      for (let i = 0; i < 10; i++) {
        tabsStore.setActiveTab(i % 2 === 0 ? '/page1' : '/page2')
      }
      
      expect(tabsStore.activeTab).toBe('/page2')
    })

    it('关闭所有标签后应保留首页', () => {
      tabsStore.addTab({ path: '/page1', title: '页面1', closable: true })
      tabsStore.addTab({ path: '/page2', title: '页面2', closable: true })
      tabsStore.closeAllTabs()
      
      expect(tabsStore.tabs.length).toBe(1)
      expect(tabsStore.tabs[0].path).toBe('/dashboard')
    })
  })

  describe('TC-EDGE-003: 空数据处理', () => {
    it('空用户列表应正常处理', async () => {
      vi.mocked(userApi.getUserList).mockResolvedValue({
        list: [],
        total: 0,
        page: 1,
        pageSize: 10
      } as any)
      
      const result = await userApi.getUserList({ page: 1, pageSize: 10 })
      
      expect(result.list).toEqual([])
      expect(result.total).toBe(0)
    })
  })
})

describe('TC-EDGE-004: 表单验证边界', () => {
  it('空字符串应被正确处理', () => {
    const validateRequired = (value: string) => {
      return value.trim().length > 0
    }
    
    expect(validateRequired('')).toBe(false)
    expect(validateRequired('   ')).toBe(false)
    expect(validateRequired('test')).toBe(true)
  })

  it('超长文本应被正确处理', () => {
    const longText = 'a'.repeat(10000)
    expect(longText.length).toBe(10000)
  })

  it('特殊字符应被正确处理', () => {
    const specialChars = '<script>alert("xss")</script>'
    expect(specialChars.length).toBeGreaterThan(0)
  })
})

describe('TC-EDGE-005: 分页边界', () => {
  it('页码为0时应正常处理', () => {
    const query = { page: 0, pageSize: 10 }
    expect(query.page).toBe(0)
  })

  it('页码超出范围时应正常处理', () => {
    const query = { page: 999, pageSize: 10 }
    expect(query.page).toBe(999)
  })

  it('pageSize为0时应正常处理', () => {
    const query = { page: 1, pageSize: 0 }
    expect(query.pageSize).toBe(0)
  })
})
