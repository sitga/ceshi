import { defineStore } from 'pinia'
import type { MenuItem } from '@/types'

interface PermissionState {
  routes: MenuItem[]
}

const constantRoutes = [
  { id: 1, name: '首页', path: '/dashboard', icon: 'HomeFilled' },
  {
    id: 2,
    name: '系统管理',
    path: '/system',
    icon: 'Setting',
    children: [
      { id: 3, name: '用户管理', path: '/system/user', icon: 'User' },
      { id: 4, name: '角色管理', path: '/system/role', icon: 'UserFilled' },
      { id: 5, name: '菜单管理', path: '/system/menu', icon: 'Menu' }
    ]
  }
]

export const usePermissionStore = defineStore('permission', {
  state: (): PermissionState => ({
    routes: []
  }),

  getters: {
    menuList: (state) => state.routes
  },

  actions: {
    generateRoutes(roles: string[]) {
      if (roles.includes('admin')) {
        this.routes = constantRoutes
      } else {
        this.routes = [constantRoutes[0]]
      }
      return this.routes
    }
  }
})
