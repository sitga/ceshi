import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  getToken,
  setToken,
  removeToken,
  getUser,
  setUser,
  removeUser,
  getSettings,
  setSettings,
  clearStorage
} from '@/utils/storage'

describe('存储层异常处理测试', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('Token 存储测试', () => {
    it('应该正确设置 token', () => {
      setToken('test-token')
      expect(localStorage.getItem('admin_token')).toBe('test-token')
    })

    it('应该正确获取 token', () => {
      localStorage.setItem('admin_token', 'saved-token')
      const token = getToken()
      expect(token).toBe('saved-token')
    })

    it('应该正确删除 token', () => {
      localStorage.setItem('admin_token', 'test')
      removeToken()
      expect(localStorage.getItem('admin_token')).toBeNull()
    })

    it('token 不存在时应该返回 null', () => {
      const token = getToken()
      expect(token).toBeNull()
    })
  })

  describe('用户信息存储测试', () => {
    it('应该正确设置用户信息', () => {
      const userInfo = { id: 1, username: 'admin' }
      setUser(userInfo)
      expect(localStorage.getItem('admin_user')).toBe(JSON.stringify(userInfo))
    })

    it('应该正确获取用户信息', () => {
      const userInfo = { id: 1, username: 'admin' }
      localStorage.setItem('admin_user', JSON.stringify(userInfo))
      const user = getUser()
      expect(user).toEqual(userInfo)
    })

    it('应该正确删除用户信息', () => {
      localStorage.setItem('admin_user', 'test')
      removeUser()
      expect(localStorage.getItem('admin_user')).toBeNull()
    })

    it('用户信息不存在时应该返回 null', () => {
      const user = getUser()
      expect(user).toBeNull()
    })

    it('用户信息 JSON 解析失败时应该返回 null', () => {
      localStorage.setItem('admin_user', 'invalid-json')
      const user = getUser()
      expect(user).toBeNull()
    })
  })

  describe('设置存储测试', () => {
    it('应该正确设置设置信息', () => {
      const settings = { theme: 'dark', language: 'zh-CN' }
      setSettings(settings)
      expect(localStorage.getItem('admin_settings')).toBe(JSON.stringify(settings))
    })

    it('应该正确获取设置信息', () => {
      const settings = { theme: 'dark', language: 'zh-CN' }
      localStorage.setItem('admin_settings', JSON.stringify(settings))
      const savedSettings = getSettings()
      expect(savedSettings).toEqual(settings)
    })

    it('设置不存在时应该返回 null', () => {
      const settings = getSettings()
      expect(settings).toBeNull()
    })
  })

  describe('存储异常测试', () => {
    it('清除所有存储应该正确工作', () => {
      localStorage.setItem('admin_token', 'test')
      localStorage.setItem('admin_user', 'test')
      clearStorage()
      expect(localStorage.getItem('admin_token')).toBeNull()
      expect(localStorage.getItem('admin_user')).toBeNull()
    })

    it('重复删除不应该报错', () => {
      expect(() => {
        removeToken()
        removeToken()
        removeUser()
        removeUser()
      }).not.toThrow()
    })
  })

  describe('存储边界测试', () => {
    it('空字符串应该正确存储', () => {
      setToken('')
      expect(localStorage.getItem('admin_token')).toBe('')
    })

    it('特殊字符应该正确存储', () => {
      const specialToken = 'token-with-special-chars!@#$%^&*()'
      setToken(specialToken)
      expect(localStorage.getItem('admin_token')).toBe(specialToken)
    })

    it('Unicode 字符应该正确存储', () => {
      const unicodeData = { name: '中文测试😀🎉' }
      setUser(unicodeData)
      expect(localStorage.getItem('admin_user')).toBe(JSON.stringify(unicodeData))
    })

    it('大对象应该正确存储', () => {
      const largeObject = {
        data: Array(1000).fill({ id: 1, name: 'test' })
      }
      setUser(largeObject)
      expect(localStorage.getItem('admin_user')).toBe(JSON.stringify(largeObject))
    })
  })

  describe('存储一致性测试', () => {
    it('设置后立即获取应该一致', () => {
      const token = 'consistency-test-token'
      setToken(token)
      const retrieved = getToken()
      expect(retrieved).toBe(token)
    })

    it('删除后获取应该返回 null', () => {
      setToken('test')
      removeToken()
      const token = getToken()
      expect(token).toBeNull()
    })
  })
})
