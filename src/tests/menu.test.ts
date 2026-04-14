import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import * as menuApi from '@/api/menu'
import request from '@/utils/request'

vi.mock('@/utils/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

describe('菜单API测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('TC-MENU-API-001: 获取菜单列表', () => {
    it('应正确调用获取菜单列表接口', async () => {
      const mockResponse = [
        { id: 1, name: '首页', path: '/dashboard', icon: 'HomeFilled', parentId: 0 },
        { id: 2, name: '系统管理', path: '/system', icon: 'Setting', parentId: 0 }
      ]
      vi.mocked(request.get).mockResolvedValue(mockResponse)
      
      const result = await menuApi.getMenuList()
      
      expect(request.get).toHaveBeenCalledWith('/menu/list')
      expect(result).toEqual(mockResponse)
    })
  })

  describe('TC-MENU-API-002: 创建菜单', () => {
    it('应正确调用创建菜单接口', async () => {
      vi.mocked(request.post).mockResolvedValue({})
      
      const menuData = { name: '新菜单', path: '/new-menu', icon: 'Menu', parentId: 0 }
      await menuApi.createMenu(menuData)
      
      expect(request.post).toHaveBeenCalledWith('/menu', menuData)
    })
  })

  describe('TC-MENU-API-003: 更新菜单', () => {
    it('应正确调用更新菜单接口', async () => {
      vi.mocked(request.put).mockResolvedValue({})
      
      const menuData = { name: '修改后的菜单' }
      await menuApi.updateMenu(1, menuData)
      
      expect(request.put).toHaveBeenCalledWith('/menu/1', menuData)
    })
  })

  describe('TC-MENU-API-004: 删除菜单', () => {
    it('应正确调用删除菜单接口', async () => {
      vi.mocked(request.delete).mockResolvedValue({})
      
      await menuApi.deleteMenu(1)
      
      expect(request.delete).toHaveBeenCalledWith('/menu/1')
    })
  })
})

describe('TC-MENU-API-005: 边界场景测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('API错误应正确抛出', async () => {
    vi.mocked(request.get).mockRejectedValue(new Error('获取失败'))
    
    await expect(menuApi.getMenuList()).rejects.toThrow('获取失败')
  })

  it('空菜单列表应正常返回', async () => {
    vi.mocked(request.get).mockResolvedValue([])
    
    const result = await menuApi.getMenuList()
    
    expect(result).toEqual([])
  })

  it('树形菜单数据应正确处理', async () => {
    const mockTreeData = [
      { id: 1, name: '首页', path: '/dashboard', icon: 'HomeFilled', parentId: 0 },
      { id: 2, name: '系统管理', path: '/system', icon: 'Setting', parentId: 0 },
      { id: 3, name: '用户管理', path: '/system/user', icon: 'User', parentId: 2 }
    ]
    vi.mocked(request.get).mockResolvedValue(mockTreeData)
    
    const result = await menuApi.getMenuList()
    
    expect(result.length).toBe(3)
  })
})
