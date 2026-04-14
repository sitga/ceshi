/**
 * 工具函数测试 - 性能优化相关
 * 测试范围：防抖、节流、缓存等优化函数
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { debounce, throttle } from '../../src/utils/optimize'

describe('性能优化工具函数测试', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('防抖函数 (debounce)', () => {
    it('应在指定延迟后执行函数', () => {
      const fn = vi.fn()
      const debouncedFn = debounce(fn, 300)

      debouncedFn()
      expect(fn).not.toHaveBeenCalled()

      vi.advanceTimersByTime(300)
      expect(fn).toHaveBeenCalledTimes(1)
    })

    it('多次调用应只执行最后一次', () => {
      const fn = vi.fn()
      const debouncedFn = debounce(fn, 300)

      debouncedFn('first')
      debouncedFn('second')
      debouncedFn('third')

      vi.advanceTimersByTime(300)
      expect(fn).toHaveBeenCalledTimes(1)
      expect(fn).toHaveBeenCalledWith('third')
    })
  })

  describe('节流函数 (throttle)', () => {
    it('应在指定间隔内只执行一次', () => {
      const fn = vi.fn()
      const throttledFn = throttle(fn, 300)

      throttledFn()
      expect(fn).toHaveBeenCalledTimes(1)

      throttledFn()
      throttledFn()
      expect(fn).toHaveBeenCalledTimes(1)
    })

    it('应传递正确的参数', () => {
      const fn = vi.fn()
      const throttledFn = throttle(fn, 300)

      throttledFn('arg1', 'arg2')
      expect(fn).toHaveBeenCalledWith('arg1', 'arg2')
    })
  })
})
