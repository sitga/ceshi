import { vi } from 'vitest'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'

export interface MockResponse {
  code: number
  message: string
  data: any
}

export const createMockAxiosResponse = (data: any, code = 200, message = 'success'): AxiosResponse => ({
  data: { code, message, data },
  status: code,
  statusText: message,
  headers: {},
  config: {} as InternalAxiosRequestConfig
})

export const createMockError = (message: string, code?: string) => {
  const error = new Error(message) as any
  if (code) error.code = code
  error.response = {
    status: 500,
    data: { message }
  }
  return error
}

export const mockLocalStorage = () => {
  const store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key])
    }),
    getStore: () => store
  }
}

export const mockRouter = () => ({
  push: vi.fn(),
  replace: vi.fn(),
  go: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  currentRoute: {
    value: {
      path: '/',
      params: {},
      query: {}
    }
  }
})

export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const mockWindowLocation = () => {
  const originalLocation = window.location
  delete (window as any).location
  window.location = {
    ...originalLocation,
    href: '',
    reload: vi.fn()
  } as any
  return () => {
    window.location = originalLocation
  }
}
