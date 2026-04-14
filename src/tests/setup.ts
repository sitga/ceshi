import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { vi } from 'vitest'

config.global.plugins = []

vi.mock('element-plus', async (importOriginal) => {
  const actual = await importOriginal() as any
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn()
    },
    ElMessageBox: {
      confirm: vi.fn().mockResolvedValue(true)
    }
  }
})

vi.mock('element-plus/theme-chalk/base.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-message.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-message-box.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-button.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-input.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-form.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-table.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-dialog.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-tag.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-pagination.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-dropdown.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-breadcrumb.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-avatar.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-select.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-radio.css', () => ({}))
vi.mock('element-plus/theme-chalk/el-icon.css', () => ({}))
vi.mock('element-plus/theme-chalk/index.css', () => ({}))

vi.mock('@/utils/storage', () => ({
  getToken: vi.fn(() => null),
  setToken: vi.fn(),
  removeToken: vi.fn(),
  setUser: vi.fn(),
  getUser: vi.fn(),
  removeUser: vi.fn()
}))

vi.mock('@/utils/request', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

beforeEach(() => {
  setActivePinia(createPinia())
})
