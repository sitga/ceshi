import request from '@/utils/request'

interface Statistics {
  userCount: number
  orderCount: number
  salesAmount: number
  visitCount: number
}

export const getStatistics = (): Promise<Statistics> => {
  return request.get<Statistics>('/dashboard/statistics')
}
