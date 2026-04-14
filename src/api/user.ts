import request from '@/utils/request'
import type { UserInfo, PageQuery, PageResult } from '@/types'

interface LoginData {
  username: string
  password: string
}

interface LoginResult {
  token: string
  userInfo: UserInfo
}

export const login = (data: LoginData) => {
  return request.post<any, LoginResult>('/login', data)
}

export const getUserInfo = () => {
  return request.get<any, UserInfo>('/user/info')
}

export const getUserList = (params: PageQuery & { keyword?: string }) => {
  return request.get<any, PageResult<any>>('/user/list', { params })
}

export const createUser = (data: any) => {
  return request.post('/user', data)
}

export const updateUser = (id: number, data: any) => {
  return request.put(`/user/${id}`, data)
}

export const deleteUser = (id: number) => {
  return request.delete(`/user/${id}`)
}
