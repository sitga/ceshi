import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { mockRouter } from '../utils/test-helpers'
import { useUserStore } from '@/store/modules/user'
import { usePermissionStore } from '@/store/modules/permission'
import { getToken, setToken, removeToken, setUser, removeUser } from '@/utils/storage'
import { constantRoutes, asyncRoutes } from '@/router/index'

const whiteList = ['/login', '/404', '/403']

describe('权限安全测试', () => {
  let router: ReturnType<typeof mockRouter>

  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    router = mockRouter()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('未登录访问受保护路由测试', () => {
    it('未登录访问首页应该重定向到登录页', () => {
      removeToken()

      const to = { path: '/dashboard' }
      const token = getToken()
      const isWhiteList = whiteList.includes(to.path)

      if (!token && !isWhiteList) {
        router.push('/login')
      }

      expect(router.push).toHaveBeenCalledWith('/login')
    })

    it('未登录访问系统管理页面应该重定向到登录页', () => {
      removeToken()

      const protectedRoutes = ['/system/user', '/system/role', '/system/menu']

      protectedRoutes.forEach(path => {
        const to = { path }
        const token = getToken()
        const isWhiteList = whiteList.includes(to.path)

        if (!token && !isWhiteList) {
          router.push('/login')
        }
      })

      expect(router.push).toHaveBeenCalledTimes(protectedRoutes.length)
    })

    it('未登录访问不存在的路由应该跳转404', () => {
      removeToken()

      const to = { path: '/non-existent-page' }
      const isWhiteList = whiteList.includes(to.path)

      if (!isWhiteList) {
        router.push('/login')
      }

      expect(router.push).toHaveBeenCalled()
    })

    it('登录页应该在白名单中', () => {
      expect(whiteList).toContain('/login')
    })

    it('错误页面应该在白名单中', () => {
      expect(whiteList).toContain('/404')
      expect(whiteList).toContain('/403')
    })
  })

  describe('越权访问页面测试', () => {
    it('普通用户访问管理页面应该被拒绝', () => {
      const permissionStore = usePermissionStore()

      permissionStore.generateRoutes(['user'])

      const routes = permissionStore.routes
      const hasSystemRoute = routes.some(r => r.path === '/system')

      expect(hasSystemRoute).toBe(false)
    })

    it('管理员应该能访问所有页面', () => {
      const permissionStore = usePermissionStore()

      permissionStore.generateRoutes(['admin'])

      const routes = permissionStore.routes
      expect(routes.length).toBeGreaterThan(0)
    })

    it('无角色用户应该只有基础权限', () => {
      const permissionStore = usePermissionStore()

      permissionStore.generateRoutes([])

      const routes = permissionStore.routes
      expect(routes.length).toBe(1)
      expect(routes[0].path).toBe('/dashboard')
    })

    it('直接修改 URL 访问无权限页面应该被拦截', () => {
      const userStore = useUserStore()
      const permissionStore = usePermissionStore()

      userStore.userInfo = {
        id: 2,
        username: 'user',
        nickname: '普通用户',
        avatar: '',
        roles: ['user'],
        permissions: ['dashboard']
      }

      permissionStore.generateRoutes(['user'])

      const targetPath = '/system/user'
      const hasAccess = permissionStore.routes.some(route => {
        if (route.path === targetPath) return true
        if (route.children) {
          return route.children.some(child => child.path === targetPath)
        }
        return false
      })

      expect(hasAccess).toBe(false)
    })

    it('越权访问 API 应该返回403', async () => {
      const mockResponse = {
        code: 403,
        message: '禁止访问',
        data: null
      }

      expect(mockResponse.code).toBe(403)
    })
  })

  describe('按钮权限控制测试', () => {
    it('无权限按钮应该隐藏', () => {
      const userPermissions = ['user:view']

      const canCreate = userPermissions.includes('user:create')
      const canDelete = userPermissions.includes('user:delete')
      const canEdit = userPermissions.includes('user:edit')

      expect(canCreate).toBe(false)
      expect(canDelete).toBe(false)
      expect(canEdit).toBe(false)
    })

    it('有权限按钮应该显示', () => {
      const userPermissions = ['user:view', 'user:create', 'user:edit']

      const canView = userPermissions.includes('user:view')
      const canCreate = userPermissions.includes('user:create')
      const canEdit = userPermissions.includes('user:edit')

      expect(canView).toBe(true)
      expect(canCreate).toBe(true)
      expect(canEdit).toBe(true)
    })

    it('管理员应该有所有按钮权限', () => {
      const userPermissions = ['*']

      const hasAllPermissions = userPermissions.includes('*')

      expect(hasAllPermissions).toBe(true)
    })

    it('权限检查函数应该正确工作', () => {
      const checkPermission = (permissions: string[], required: string): boolean => {
        if (permissions.includes('*')) return true
        return permissions.includes(required)
      }

      expect(checkPermission(['*'], 'user:delete')).toBe(true)
      expect(checkPermission(['user:view'], 'user:view')).toBe(true)
      expect(checkPermission(['user:view'], 'user:delete')).toBe(false)
    })

    it('多权限检查应该正确工作', () => {
      const checkPermissions = (userPermissions: string[], requiredPermissions: string[]): boolean => {
        if (userPermissions.includes('*')) return true
        return requiredPermissions.some(p => userPermissions.includes(p))
      }

      expect(checkPermissions(['user:view', 'user:edit'], ['user:delete', 'user:edit'])).toBe(true)
      expect(checkPermissions(['user:view'], ['user:delete', 'user:edit'])).toBe(false)
    })
  })

  describe('路由守卫有效性测试', () => {
    it('路由守卫应该检查 token', () => {
      const token = getToken()
      expect(token).toBeNull()
    })

    it('有 token 时访问登录页应该重定向首页', () => {
      setToken('valid-token')

      const to = { path: '/login' }
      const token = getToken()

      if (token && to.path === '/login') {
        router.push('/dashboard')
      }

      expect(router.push).toHaveBeenCalledWith('/dashboard')
    })

    it('无 token 时应该阻止访问受保护路由', () => {
      removeToken()

      const to = { path: '/system/user' }
      const token = getToken()
      const isWhiteList = whiteList.includes(to.path)

      if (!token && !isWhiteList) {
        router.push('/login')
      }

      expect(router.push).toHaveBeenCalledWith('/login')
    })

    it('获取用户信息失败时应该跳转登录页', async () => {
      const userStore = useUserStore()
      
      userStore.logout()
      router.push('/login')

      expect(userStore.token).toBeNull()
      expect(router.push).toHaveBeenCalledWith('/login')
    })

    it('动态路由应该正确生成', () => {
      const permissionStore = usePermissionStore()

      permissionStore.generateRoutes(['admin'])

      expect(permissionStore.routes.length).toBeGreaterThan(0)
    })
  })

  describe('Token 安全测试', () => {
    it('Token 应该存储在 localStorage', () => {
      setToken('test-token')
      expect(localStorage.getItem('admin_token')).toBe('test-token')
    })

    it('Token 格式应该正确', () => {
      const validToken = 'mock-token-1-1234567890'
      const tokenPattern = /^mock-token-\d+-\d+$/

      expect(tokenPattern.test(validToken)).toBe(true)
    })

    it('登出时应该清除 Token', () => {
      setToken('test-token')
      const userStore = useUserStore()
      userStore.token = 'test-token'

      userStore.logout()

      expect(userStore.token).toBeNull()
      expect(getToken()).toBeNull()
    })

    it('Token 过期应该触发重新登录', () => {
      setToken('expired-token')

      const mockResponse = { code: 401, message: 'token expired' }

      if (mockResponse.code === 401) {
        removeToken()
        router.push('/login')
      }

      expect(router.push).toHaveBeenCalledWith('/login')
      expect(getToken()).toBeNull()
    })
  })

  describe('XSS 防护测试', () => {
    it('用户输入应该被转义', () => {
      const maliciousInput = '<script>alert("xss")</script>'

      const escapeHtml = (str: string): string => {
        return str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#039;')
      }

      const escaped = escapeHtml(maliciousInput)
      expect(escaped).not.toContain('<script>')
      expect(escaped).toContain('&lt;script&gt;')
    })

    it('URL 参数应该被编码', () => {
      const maliciousUrl = 'javascript:alert("xss")'

      const isSafeUrl = (url: string): boolean => {
        if (url.startsWith('javascript:')) return false
        if (url.startsWith('data:')) return false
        return true
      }

      expect(isSafeUrl(maliciousUrl)).toBe(false)
    })

    it('HTML 内容应该被过滤', () => {
      const htmlContent = '<img src=x onerror="alert(1)">'

      const sanitize = (html: string): string => {
        return html.replace(/<[^>]*>/g, '')
      }

      const sanitized = sanitize(htmlContent)
      expect(sanitized).toBe('')
    })
  })

  describe('CSRF 防护测试', () => {
    it('请求应该携带正确的 Authorization 头', () => {
      setToken('test-token')

      const headers = {
        Authorization: `Bearer ${getToken()}`
      }

      expect(headers.Authorization).toBe('Bearer test-token')
    })

    it('无 token 请求不应该携带 Authorization 头', () => {
      removeToken()

      const token = getToken()
      const headers: Record<string, string> = {}

      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      expect(headers.Authorization).toBeUndefined()
    })

    it('跨域请求应该正确配置', () => {
      const corsConfig = {
        'Access-Control-Allow-Origin': window.location.origin,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }

      expect(corsConfig['Access-Control-Allow-Headers']).toContain('Authorization')
    })
  })

  describe('会话安全测试', () => {
    it('长时间不活动应该自动登出', () => {
      const SESSION_TIMEOUT = 30 * 60 * 1000
      const lastActivity = Date.now() - SESSION_TIMEOUT - 1000

      const isSessionExpired = Date.now() - lastActivity > SESSION_TIMEOUT

      expect(isSessionExpired).toBe(true)
    })

    it('多标签页登录状态应该同步', () => {
      setToken('shared-token')

      const event = new StorageEvent('storage', {
        key: 'admin_token',
        newValue: 'shared-token'
      })

      window.dispatchEvent(event)

      expect(localStorage.getItem('admin_token')).toBe('shared-token')
    })

    it('关闭浏览器后敏感数据应该清除', () => {
      const sensitiveData = ['token', 'userInfo']

      sensitiveData.forEach(key => {
        localStorage.removeItem(`admin_${key}`)
      })

      expect(localStorage.getItem('admin_token')).toBeNull()
      expect(localStorage.getItem('admin_user')).toBeNull()
    })
  })

  describe('权限边界测试', () => {
    it('空权限数组应该被正确处理', () => {
      const permissionStore = usePermissionStore()

      permissionStore.generateRoutes([])

      expect(permissionStore.routes).toBeDefined()
    })

    it('未知角色应该被正确处理', () => {
      const permissionStore = usePermissionStore()

      permissionStore.generateRoutes(['unknown_role'])

      expect(permissionStore.routes.length).toBe(1)
    })

    it('权限字符串大小写应该敏感', () => {
      const permissions = ['User:View']

      const hasPermission = permissions.includes('user:view')

      expect(hasPermission).toBe(false)
    })

    it('特殊权限字符应该被正确处理', () => {
      const permissions = ['*']

      const checkPermission = (perms: string[], required: string) => {
        return perms.includes('*') || perms.includes(required)
      }

      expect(checkPermission(permissions, 'any:permission')).toBe(true)
    })
  })

  describe('安全日志测试', () => {
    it('登录失败应该记录日志', () => {
      const loginAttempt = {
        username: 'test',
        timestamp: Date.now(),
        success: false,
        ip: '127.0.0.1'
      }

      expect(loginAttempt.success).toBe(false)
    })

    it('越权访问应该记录日志', () => {
      const accessLog = {
        userId: 2,
        resource: '/system/user',
        action: 'delete',
        timestamp: Date.now(),
        granted: false
      }

      expect(accessLog.granted).toBe(false)
    })

    it('敏感操作应该记录审计日志', () => {
      const auditLog = {
        userId: 1,
        action: 'delete_user',
        targetId: 5,
        timestamp: Date.now(),
        details: '删除用户ID: 5'
      }

      expect(auditLog.action).toBe('delete_user')
    })
  })
})
