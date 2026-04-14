export interface UserInfo {
  id: number
  username: string
  nickname: string
  avatar: string
  roles: string[]
  permissions: string[]
}

export interface MenuItem {
  id: number
  name: string
  path: string
  icon: string
  children?: MenuItem[]
}

export interface TabItem {
  path: string
  title: string
  closable?: boolean
}

export interface GlobalSettings {
  theme: 'light' | 'dark'
  language: 'zh-CN' | 'en-US'
  size: 'small' | 'default' | 'large'
  sidebarCollapse: boolean
}

export interface HttpResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageQuery {
  page: number
  pageSize: number
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
