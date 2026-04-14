import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getToken, removeToken, removeUser } from './storage'
import router from '@/router'
import { mockService } from '@/mock/mock-service'

const MOCK_ENABLED = true

interface MockRequest {
  get: <T = any>(url: string, config?: AxiosRequestConfig) => Promise<T>
  post: <T = any>(url: string, data?: any) => Promise<T>
  put: <T = any>(url: string, data?: any) => Promise<T>
  delete: <T = any>(url: string) => Promise<T>
}

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_PREFIX || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data
    if (res.code !== 200) {
      ElMessage({
        message: res.message || '请求失败',
        type: 'error',
        duration: 3 * 1000
      })

      if (res.code === 401) {
        ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          removeToken()
          removeUser()
          router.push('/login')
        })
      }
      return Promise.reject(new Error(res.message || '请求失败'))
    } else {
      return res
    }
  },
  (error) => {
    ElMessage({
      message: error.message || '网络错误',
      type: 'error',
      duration: 3 * 1000
    })
    return Promise.reject(error)
  }
)

const mockRequest: MockRequest = {
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return mockService(url, 'GET', undefined, config?.params) as Promise<T>
  },
  post: <T = any>(url: string, data?: any): Promise<T> => {
    return mockService(url, 'POST', data) as Promise<T>
  },
  put: <T = any>(url: string, data?: any): Promise<T> => {
    return mockService(url, 'PUT', data) as Promise<T>
  },
  delete: <T = any>(url: string): Promise<T> => {
    return mockService(url, 'DELETE') as Promise<T>
  }
}

export default (MOCK_ENABLED ? mockRequest : service) as MockRequest

