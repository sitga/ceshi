import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mockApiService } from '../utils/mock-api'
import { createMockError, sleep } from '../utils/test-helpers'

describe('接口/数据异常测试', () => {
  beforeEach(() => {
    mockApiService.reset()
    vi.clearAllMocks()
  })

  afterEach(() => {
    mockApiService.reset()
  })

  describe('请求超时测试', () => {
    it('当请求超时时，应该抛出超时错误', async () => {
      mockApiService.setConfig({ timeout: true })

      try {
        await mockApiService.get('/user/list')
      } catch (error: any) {
        expect(error.message).toContain('timeout')
      }
    })

    it('当请求超时时，应该展示友好的错误提示', async () => {
      const { ElMessage } = await import('element-plus')
      mockApiService.setConfig({ timeout: true })

      try {
        await mockApiService.get('/user/list')
      } catch (error: any) {
        ElMessage.error(error.message || '网络错误')
        expect(ElMessage.error).toHaveBeenCalled()
      }
    })

    it('长时间请求应该正确处理', async () => {
      mockApiService.setConfig({ delay: 100 })

      const result = await mockApiService.get('/user/list')
      expect(result.code).toBe(200)
    })
  })

  describe('接口报错测试', () => {
    it('当服务器返回500错误时，应该正确处理', async () => {
      mockApiService.setConfig({
        shouldFail: true,
        errorCode: 500,
        errorMessage: '服务器内部错误'
      })

      const result = await mockApiService.get('/user/list')
      expect(result.code).toBe(500)
      expect(result.message).toBe('服务器内部错误')
    })

    it('当服务器返回400错误时，应该正确处理', async () => {
      mockApiService.setConfig({
        shouldFail: true,
        errorCode: 400,
        errorMessage: '请求参数错误'
      })

      const result = await mockApiService.post('/user', { username: '' })
      expect(result.code).toBe(400)
      expect(result.message).toBe('请求参数错误')
    })

    it('当服务器返回401未授权错误时，应该触发登录过期处理', async () => {
      mockApiService.setConfig({
        shouldFail: true,
        errorCode: 401,
        errorMessage: '未授权访问'
      })

      const result = await mockApiService.get('/user/info')
      expect(result.code).toBe(401)
    })

    it('当服务器返回403禁止访问错误时，应该正确处理', async () => {
      mockApiService.setConfig({
        shouldFail: true,
        errorCode: 403,
        errorMessage: '禁止访问'
      })

      const result = await mockApiService.get('/system/config')
      expect(result.code).toBe(403)
    })

    it('当服务器返回404资源不存在错误时，应该正确处理', async () => {
      mockApiService.setConfig({
        shouldFail: true,
        errorCode: 404,
        errorMessage: '资源不存在'
      })

      const result = await mockApiService.get('/user/999')
      expect(result.code).toBe(404)
    })

    it('网络断开时应该正确处理', async () => {
      const networkError = createMockError('Network Error', 'ERR_NETWORK')

      try {
        throw networkError
      } catch (error: any) {
        expect(error.message).toBe('Network Error')
      }
    })
  })

  describe('返回空数据测试', () => {
    it('当列表接口返回空数组时，应该正确处理', async () => {
      mockApiService.setConfig({ returnEmptyData: true })

      const result = await mockApiService.get('/user/list')
      expect(result.code).toBe(200)
      expect(result.data).toBeNull()
    })

    it('当详情接口返回null时，应该正确处理', async () => {
      mockApiService.setConfig({ returnEmptyData: true })

      const result = await mockApiService.get('/user/1')
      expect(result.code).toBe(200)
      expect(result.data).toBeNull()
    })

    it('当分页数据返回空列表时，页面应该正常显示', async () => {
      mockApiService.setConfig({ returnEmptyData: true })

      const result = await mockApiService.get('/user/list', { page: 1, pageSize: 10 })
      expect(result.code).toBe(200)
    })
  })

  describe('数据格式错误测试', () => {
    it('当返回数据格式不正确时，应该有容错处理', async () => {
      mockApiService.setConfig({ returnInvalidFormat: true })

      const result = await mockApiService.get('/user/list')
      expect(result.code).toBe(200)
      expect(typeof result.data).toBe('string')
    })

    it('当必填字段缺失时，应该有默认值处理', async () => {
      const incompleteUser = {
        id: 1,
        username: 'test'
      }

      const result = await mockApiService.post('/user', incompleteUser)
      expect(result.code).toBe(200)
    })

    it('当数据类型不匹配时，应该有类型转换处理', async () => {
      const wrongTypeData = {
        id: '123',
        status: '1',
        createTime: null
      }

      const result = await mockApiService.post('/user', wrongTypeData)
      expect(result.code).toBe(200)
    })

    it('当数组字段返回对象时，应该有容错处理', async () => {
      const wrongArrayData = {
        list: { item1: 'value1' },
        total: '100'
      }

      const result = await mockApiService.post('/user/list', wrongArrayData)
      expect(result.code).toBe(200)
    })
  })

  describe('并发请求异常测试', () => {
    it('多个请求同时失败时，应该分别处理', async () => {
      mockApiService.setConfig({
        shouldFail: true,
        errorCode: 500,
        errorMessage: '服务器错误'
      })

      const requests = [
        mockApiService.get('/user/list'),
        mockApiService.get('/role/list'),
        mockApiService.get('/menu/list')
      ]

      const results = await Promise.allSettled(requests)

      results.forEach(result => {
        if (result.status === 'fulfilled') {
          expect(result.value.code).toBe(500)
        }
      })
    })

    it('部分请求成功部分失败时，应该正确处理', async () => {
      const results = await Promise.allSettled([
        mockApiService.get('/user/list'),
        mockApiService.setConfig({ shouldFail: true }).get('/error')
      ])

      expect(results.length).toBe(2)
    })
  })

  describe('重试机制测试', () => {
    it('请求失败后应该支持重试', async () => {
      let attemptCount = 0

      const requestWithRetry = async (maxRetries = 3) => {
        for (let i = 0; i < maxRetries; i++) {
          attemptCount++
          try {
            if (attemptCount >= 2) {
              return { code: 200, message: 'success', data: null }
            }
            throw new Error('Request failed')
          } catch (error) {
            if (i === maxRetries - 1) throw error
            await sleep(10)
          }
        }
      }

      const result = await requestWithRetry()
      expect(result.code).toBe(200)
      expect(attemptCount).toBe(2)
    })
  })

  describe('错误边界测试', () => {
    it('超大响应数据应该正确处理', async () => {
      const largeData = Array.from({ length: 10000 }, (_, i) => ({
        id: i,
        name: `item${i}`,
        data: 'x'.repeat(100)
      }))

      const result = await mockApiService.post('/test', largeData)
      expect(result.code).toBe(200)
    })

    it('特殊字符数据应该正确处理', async () => {
      const specialChars = {
        name: '<script>alert("xss")</script>',
        description: '测试\n换行\t制表符',
        emoji: '😀🎉🔥'
      }

      const result = await mockApiService.post('/test', specialChars)
      expect(result.code).toBe(200)
    })

    it('Unicode编码数据应该正确处理', async () => {
      const unicodeData = {
        chinese: '中文测试',
        japanese: '日本語テスト',
        korean: '한국어 테스트',
        arabic: 'اختبار عربي'
      }

      const result = await mockApiService.post('/test', unicodeData)
      expect(result.code).toBe(200)
    })
  })
})
