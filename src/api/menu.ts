import request from '@/utils/request'

export const getMenuList = () => {
  return request.get<any, any[]>('/menu/list')
}

export const createMenu = (data: any) => {
  return request.post('/menu', data)
}

export const updateMenu = (id: number, data: any) => {
  return request.put(`/menu/${id}`, data)
}

export const deleteMenu = (id: number) => {
  return request.delete(`/menu/${id}`)
}
