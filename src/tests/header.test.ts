import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSettingsStore } from '@/store/modules/settings'

vi.mock('@/store', () => ({
  useUserStore: vi.fn(() => ({
    userInfo: { nickname: '测试用户' },
    logout: vi.fn()
  })),
  useSettingsStore: vi.fn()
}))

describe('Settings Store 测试', () => {
  let settingsStore: any

  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
    settingsStore = useSettingsStore()
  })

  describe('TC-SETTINGS-001: 初始状态', () => {
    it('初始主题应为light', () => {
      expect(settingsStore.theme).toBe('light')
    })

    it('初始侧边栏折叠状态应为false', () => {
      expect(settingsStore.sidebarCollapse).toBe(false)
    })

    it('初始尺寸应为default', () => {
      expect(settingsStore.size).toBe('default')
    })

    it('初始语言应为zh-CN', () => {
      expect(settingsStore.language).toBe('zh-CN')
    })
  })

  describe('TC-SETTINGS-002: 更新设置', () => {
    it('应能更新主题', () => {
      settingsStore.updateSettings({ theme: 'dark' })
      expect(settingsStore.theme).toBe('dark')
    })

    it('应能更新侧边栏折叠状态', () => {
      settingsStore.updateSettings({ sidebarCollapse: true })
      expect(settingsStore.sidebarCollapse).toBe(true)
    })

    it('应能更新尺寸', () => {
      settingsStore.updateSettings({ size: 'large' })
      expect(settingsStore.size).toBe('large')
    })

    it('应能更新语言', () => {
      settingsStore.updateSettings({ language: 'en-US' })
      expect(settingsStore.language).toBe('en-US')
    })

    it('应能同时更新多个设置', () => {
      settingsStore.updateSettings({ 
        theme: 'dark', 
        sidebarCollapse: true,
        size: 'small'
      })
      expect(settingsStore.theme).toBe('dark')
      expect(settingsStore.sidebarCollapse).toBe(true)
      expect(settingsStore.size).toBe('small')
    })
  })

  describe('TC-SETTINGS-003: 边界场景测试', () => {
    it('更新无效主题应正常处理', () => {
      settingsStore.updateSettings({ theme: 'invalid' as any })
      expect(settingsStore.theme).toBe('invalid')
    })

    it('更新无效尺寸应正常处理', () => {
      settingsStore.updateSettings({ size: 'invalid' as any })
      expect(settingsStore.size).toBe('invalid')
    })
  })
})
