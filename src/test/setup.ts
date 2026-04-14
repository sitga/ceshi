/**
 * 测试环境初始化
 */

import { vi } from 'vitest'

// 模拟 localStorage
global.localStorage = {
  getItem: vi.fn((key: string) => null),
  setItem: vi.fn((key: string, value: string) => {}),
  removeItem: vi.fn((key: string) => {}),
  clear: vi.fn(() => {}),
  length: 0,
  key: vi.fn((index: number) => null)
} as Storage

// 模拟 window 对象
Object.defineProperty(window, 'location', {
  value: {
    href: '',
    pathname: '',
    search: '',
    hash: ''
  },
  writable: true
})

// 模拟 console 方法
global.console = {
  ...console,
  log: vi.fn(),
  error: vi.fn(),
  warn: vi.fn()
} as Console
