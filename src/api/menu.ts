import request from '@/utils/request'

interface MenuItem {
  id: number
  name: string
  path: string
  icon: string
  parentId: number
}

export const getMenuList = (): Promise<MenuItem[]> => {
  return request.get<MenuItem[]>('/menu/list')
}

export const createMenu = (data: any): Promise<void> => {
  return request.post<void>('/menu', data)
}

export const updateMenu = (id: number, data: any): Promise<void> => {
  return request.put<void>(`/menu/${id}`, data)
}

export const deleteMenu = (id: number): Promise<void> => {
  return request.delete<void>(`/menu/${id}`)
}
