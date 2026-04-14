import request from '@/utils/request'

export const getStatistics = () => {
  return request.get<any, any>('/dashboard/statistics')
}
