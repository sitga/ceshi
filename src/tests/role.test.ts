import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import * as roleApi from '@/api/role'
import request from '@/utils/request'

vi.mock('@/utils/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

describe('角色API测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setActivePinia(createPinia())
  })

  describe('TC-ROLE-API-001: 获取角色列表', () => {
    it('应正确调用获取角色列表接口', async () => {
      const mockResponse = {
        list: [
          { id: 1, name: 'admin', label: '超级管理员' },
          { id: 2, name: 'user', label: '普通用户' }
        ],
        total: 2
      }
      vi.mocked(request.get).mockResolvedValue(mockResponse)
      
      const result = await roleApi.getRoleList({ page: 1, pageSize: 10 })
      
      expect(request.get).toHaveBeenCalledWith('/role/list', { params: { page: 1, pageSize: 10 } })
      expect(result).toEqual(mockResponse)
    })

    it('无参数调用应正常工作', async () => {
      vi.mocked(request.get).mockResolvedValue({ list: [], total: 0 })
      
      await roleApi.getRoleList()
      
      expect(request.get).toHaveBeenCalledWith('/role/list', { params: undefined })
    })
  })

  describe('TC-ROLE-API-002: 创建角色', () => {
    it('应正确调用创建角色接口', async () => {
      vi.mocked(request.post).mockResolvedValue({})
      
      const roleData = { name: 'test', label: '测试角色', description: '测试描述' }
      await roleApi.createRole(roleData)
      
      expect(request.post).toHaveBeenCalledWith('/role', roleData)
    })
  })

  describe('TC-ROLE-API-003: 更新角色', () => {
    it('应正确调用更新角色接口', async () => {
      vi.mocked(request.put).mockResolvedValue({})
      
      const roleData = { label: '修改后的名称' }
      await roleApi.updateRole(1, roleData)
      
      expect(request.put).toHaveBeenCalledWith('/role/1', roleData)
    })
  })

  describe('TC-ROLE-API-004: 删除角色', () => {
    it('应正确调用删除角色接口', async () => {
      vi.mocked(request.delete).mockResolvedValue({})
      
      await roleApi.deleteRole(1)
      
      expect(request.delete).toHaveBeenCalledWith('/role/1')
    })
  })
})

describe('TC-ROLE-API-005: 边界场景测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('API错误应正确抛出', async () => {
    vi.mocked(request.get).mockRejectedValue(new Error('获取失败'))
    
    await expect(roleApi.getRoleList()).rejects.toThrow('获取失败')
  })

  it('空角色列表应正常返回', async () => {
    vi.mocked(request.get).mockResolvedValue({ list: [], total: 0 })
    
    const result = await roleApi.getRoleList()
    
    expect(result.list).toEqual([])
    expect(result.total).toBe(0)
  })
})
