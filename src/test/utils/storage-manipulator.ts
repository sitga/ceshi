/**
 * 本地存储操作工具
 * 用于模拟各种存储异常情况
 */

import { testLogger } from './test-logger'

export class StorageManipulator {
  private originalGetItem: typeof localStorage.getItem
  private originalSetItem: typeof localStorage.setItem
  private originalRemoveItem: typeof localStorage.removeItem
  private originalClear: typeof localStorage.clear

  constructor() {
    this.originalGetItem = localStorage.getItem.bind(localStorage)
    this.originalSetItem = localStorage.setItem.bind(localStorage)
    this.originalRemoveItem = localStorage.removeItem.bind(localStorage)
    this.originalClear = localStorage.clear.bind(localStorage)
  }

  // 模拟localStorage被禁用
  disableStorage() {
    Object.defineProperty(window, 'localStorage', {
      value: undefined,
      writable: true,
      configurable: true
    })
    testLogger.log('Storage', 'pass', 'localStorage已被禁用')
  }

  // 模拟localStorage已满
  simulateStorageFull() {
    Object.defineProperty(localStorage, 'setItem', {
      value: () => {
        throw new Error('QuotaExceededError: The quota has been exceeded.')
      },
      writable: true,
      configurable: true
    })
    testLogger.log('Storage', 'pass', 'localStorage已满模拟已启用')
  }

  // 模拟localStorage读取异常
  simulateReadError() {
    Object.defineProperty(localStorage, 'getItem', {
      value: () => {
        throw new Error('SecurityError: The operation is insecure.')
      },
      writable: true,
      configurable: true
    })
    testLogger.log('Storage', 'pass', 'localStorage读取异常模拟已启用')
  }

  // 清空特定key
  clearKey(key: string) {
    localStorage.removeItem(key)
    testLogger.log('Storage', 'pass', `已清空key: ${key}`)
  }

  // 设置损坏的数据
  setCorruptedData(key: string, data: string) {
    localStorage.setItem(key, data)
    testLogger.log('Storage', 'pass', `已设置损坏数据到key: ${key}`)
  }

  // 模拟token过期
  simulateTokenExpired() {
    const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE1MDAwMDAwMDB9.invalid'
    localStorage.setItem('admin_token', expiredToken)
    testLogger.log('Storage', 'pass', '已设置过期token')
  }

  // 模拟token被篡改
  simulateTokenTampered() {
    localStorage.setItem('admin_token', 'tampered_token_' + Date.now())
    testLogger.log('Storage', 'pass', '已设置被篡改的token')
  }

  // 模拟用户数据损坏
  simulateCorruptedUserData() {
    localStorage.setItem('admin_user', '{invalid json data')
    testLogger.log('Storage', 'pass', '已设置损坏的用户数据')
  }

  // 完全清空存储
  clearAll() {
    localStorage.clear()
    testLogger.log('Storage', 'pass', '已完全清空localStorage')
  }

  // 恢复原始状态
  restore() {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: this.originalGetItem,
        setItem: this.originalSetItem,
        removeItem: this.originalRemoveItem,
        clear: this.originalClear
      },
      writable: true,
      configurable: true
    })
    testLogger.log('Storage', 'pass', 'localStorage已恢复')
  }
}

export const storageManipulator = new StorageManipulator()
