import { config } from '@vue/test-utils'
import { vi } from 'vitest'

config.global.stubs = {}

vi.stubGlobal('localStorage', {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
})

vi.stubGlobal('sessionStorage', {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
})

const elMessage = vi.fn()
elMessage.success = vi.fn()
elMessage.error = vi.fn()
elMessage.warning = vi.fn()
elMessage.info = vi.fn()

const elMessageBox = {
  confirm: vi.fn().mockResolvedValue('confirm'),
  alert: vi.fn().mockResolvedValue('confirm'),
  prompt: vi.fn().mockResolvedValue('confirm')
}

vi.mock('element-plus', () => ({
  ElMessage: elMessage,
  ElMessageBox: elMessageBox
}))

beforeEach(() => {
  vi.clearAllMocks()
})

export { elMessage, elMessageBox }
