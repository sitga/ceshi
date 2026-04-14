import type { MockMethod } from 'vite-plugin-mock'
import { createProdMockServer } from 'vite-plugin-mock/client'

const mockUsers = [
  { id: 1, username: 'admin', password: '123456', nickname: '超级管理员', avatar: '', roles: ['admin'], permissions: ['*'] },
  { id: 2, username: 'user', password: '123456', nickname: '普通用户', avatar: '', roles: ['user'], permissions: ['dashboard', 'user:view'] }
]

const mockUserList = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  username: `user${i + 1}`,
  nickname: `用户${i + 1}`,
  email: `user${i + 1}@example.com`,
  phone: `1380000${String(i + 1).padStart(4, '0')}`,
  status: i % 3 === 0 ? 0 : 1,
  createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
}))

const mockRoleList = [
  { id: 1, name: 'admin', label: '超级管理员', description: '拥有所有权限', status: 1, createTime: '2024-01-01' },
  { id: 2, name: 'user', label: '普通用户', description: '基础权限', status: 1, createTime: '2024-01-02' },
  { id: 3, name: 'visitor', label: '访客', description: '仅查看权限', status: 0, createTime: '2024-01-03' }
]

const mockMenuList = [
  { id: 1, name: '首页', path: '/dashboard', icon: 'HomeFilled', parentId: 0 },
  { id: 2, name: '系统管理', path: '/system', icon: 'Setting', parentId: 0 },
  { id: 3, name: '用户管理', path: '/system/user', icon: 'User', parentId: 2 },
  { id: 4, name: '角色管理', path: '/system/role', icon: 'UserFilled', parentId: 2 },
  { id: 5, name: '菜单管理', path: '/system/menu', icon: 'Menu', parentId: 2 }
]

export const mockMethods = {
  'POST /api/login': ({ body }: any) => {
    const user = mockUsers.find(u => u.username === body.username && u.password === body.password)
    if (user) {
      return {
        code: 200,
        message: '登录成功',
        data: {
          token: `mock-token-${user.id}-${Date.now()}`,
          userInfo: { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar, roles: user.roles, permissions: user.permissions }
        }
      }
    }
    return { code: 400, message: '用户名或密码错误' }
  },

  'GET /api/user/info': () => {
    return {
      code: 200,
      message: '获取成功',
      data: mockUsers[0]
    }
  },

  'GET /api/user/list': ({ query }: any) => {
    const { page = 1, pageSize = 10, keyword = '' } = query
    let list = mockUserList
    if (keyword) {
      list = list.filter(u => u.username.includes(keyword) || u.nickname.includes(keyword))
    }
    const start = (page - 1) * pageSize
    return {
      code: 200,
      message: '获取成功',
      data: {
        list: list.slice(start, start + pageSize),
        total: list.length,
        page: Number(page),
        pageSize: Number(pageSize)
      }
    }
  },

  'POST /api/user': () => {
    return { code: 200, message: '创建成功', data: null }
  },

  'PUT /api/user/:id': () => {
    return { code: 200, message: '更新成功', data: null }
  },

  'DELETE /api/user/:id': () => {
    return { code: 200, message: '删除成功', data: null }
  },

  'GET /api/role/list': () => {
    return { code: 200, message: '获取成功', data: { list: mockRoleList, total: mockRoleList.length } }
  },

  'GET /api/menu/list': () => {
    return { code: 200, message: '获取成功', data: mockMenuList }
  },

  'GET /api/dashboard/statistics': () => {
    return {
      code: 200,
      message: '获取成功',
      data: {
        userCount: 12580,
        orderCount: 8846,
        salesAmount: 982350,
        visitCount: 156800
      }
    }
  }
}

export function setupMockServer() {
  createProdMockServer(Object.entries(mockMethods).map(([url, method]) => ({
    url: url.split(' ')[1],
    method: url.split(' ')[0].toLowerCase() as any,
    response: method
  })) as MockMethod[])
}
