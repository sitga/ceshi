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
  createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')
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

const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

export const mockService = async (url: string, method: string, data?: any, params?: any) => {
  await delay()
  
  if (url === '/login' && method === 'POST') {
    const user = mockUsers.find(u => u.username === data.username && u.password === data.password)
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
    return { code: 400, message: '用户名或密码错误', data: null }
  }

  if (url === '/user/info' && method === 'GET') {
    return {
      code: 200,
      message: '获取成功',
      data: mockUsers[0]
    }
  }

  if (url === '/user/list' && method === 'GET') {
    const { page = 1, pageSize = 10, keyword = '' } = params || {}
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
  }

  if (url === '/user' && method === 'POST') {
    return { code: 200, message: '创建成功', data: null }
  }

  if (url.startsWith('/user/') && method === 'PUT') {
    return { code: 200, message: '更新成功', data: null }
  }

  if (url.startsWith('/user/') && method === 'DELETE') {
    return { code: 200, message: '删除成功', data: null }
  }

  if (url === '/role/list' && method === 'GET') {
    return { code: 200, message: '获取成功', data: { list: mockRoleList, total: mockRoleList.length } }
  }

  if (url === '/menu/list' && method === 'GET') {
    return { code: 200, message: '获取成功', data: mockMenuList }
  }

  if (url === '/dashboard/statistics' && method === 'GET') {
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

  return { code: 200, message: 'success', data: null }
}
