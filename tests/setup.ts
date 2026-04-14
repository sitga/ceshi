/**
 * 测试环境配置
 */

import { config } from '@vue/test-utils'

// 配置Vue Test Utils
config.global.stubs = {
  // 全局stub配置
}

// 全局mock
global.mockFn = () => vi.fn()
