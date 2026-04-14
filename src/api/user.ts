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

export const login = (data: LoginData): Promise<LoginResult> => {
  return request.post<LoginResult>('/login', data)
}

export const getUserInfo = (): Promise<UserInfo> => {
  return request.get<UserInfo>('/user/info')
}

export const getUserList = (params: PageQuery & { keyword?: string }): Promise<PageResult<any>> => {
  return request.get<PageResult<any>>('/user/list', { params })
}

export const createUser = (data: any): Promise<void> => {
  return request.post<void>('/user', data)
}

export const updateUser = (id: number, data: any): Promise<void> => {
  return request.put<void>(`/user/${id}`, data)
}

export const deleteUser = (id: number): Promise<void> => {
  return request.delete<void>(`/user/${id}`)
}
