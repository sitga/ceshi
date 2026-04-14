import request from '@/utils/request'
import type { PageQuery, PageResult } from '@/types'

export const getRoleList = (params?: PageQuery) => {
  return request.get<any, PageResult<any>>('/role/list', { params })
}

export const createRole = (data: any) => {
  return request.post('/role', data)
}

export const updateRole = (id: number, data: any) => {
  return request.put(`/role/${id}`, data)
}

export const deleteRole = (id: number) => {
  return request.delete(`/role/${id}`)
}
