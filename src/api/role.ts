import request from '@/utils/request'
import type { PageQuery, PageResult } from '@/types'

export const getRoleList = (params?: PageQuery): Promise<PageResult<any>> => {
  return request.get<PageResult<any>>('/role/list', { params })
}

export const createRole = (data: any): Promise<void> => {
  return request.post<void>('/role', data)
}

export const updateRole = (id: number, data: any): Promise<void> => {
  return request.put<void>(`/role/${id}`, data)
}

export const deleteRole = (id: number): Promise<void> => {
  return request.delete<void>(`/role/${id}`)
}
