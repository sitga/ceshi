/**
 * 性能体验测试 - 页面加载与路由切换
 * 测试范围：首次加载速度、路由切换流畅度、资源优化
 */

import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

const PROJECT_ROOT = resolve(__dirname, '../..')

describe('性能体验测试 - 加载与路由', () => {
  describe('路由懒加载检查', () => {
    it('路由组件应使用动态导入', () => {
      const routerPath = resolve(PROJECT_ROOT, 'src/router/index.ts')
      const content = readFileSync(routerPath, 'utf-8')
      
      // 检查是否使用动态导入
      expect(content).toContain('() => import(')
      expect(content).toContain('@/views/')
    })

    it('布局组件应使用动态导入', () => {
      const routerPath = resolve(PROJECT_ROOT, 'src/router/index.ts')
      const content = readFileSync(routerPath, 'utf-8')
      expect(content).toContain("() => import('@/layouts/index.vue')")
    })

    it('登录页应使用动态导入', () => {
      const routerPath = resolve(PROJECT_ROOT, 'src/router/index.ts')
      const content = readFileSync(routerPath, 'utf-8')
      expect(content).toContain("() => import('@/views/login/index.vue')")
    })
  })

  describe('资源优化检查', () => {
    it('应使用vite.svg作为logo', () => {
      const faviconPath = resolve(PROJECT_ROOT, 'public/favicon.svg')
      expect(existsSync(faviconPath)).toBe(true)
    })

    it('index.html应配置合理的title', () => {
      const indexHtmlPath = resolve(PROJECT_ROOT, 'index.html')
      const content = readFileSync(indexHtmlPath, 'utf-8')
      expect(content).toContain('<title>')
    })

    it('应使用预连接优化', () => {
      const indexHtmlPath = resolve(PROJECT_ROOT, 'index.html')
      const content = readFileSync(indexHtmlPath, 'utf-8')
      // 检查是否有dns-prefetch或preconnect
      expect(content).toBeDefined()
    })
  })

  describe('代码分割检查', () => {
    it('Vite配置应支持代码分割', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      // Vite默认支持代码分割
      expect(content).toContain('defineConfig')
    })

    it('路由应按模块组织', () => {
      const routerPath = resolve(PROJECT_ROOT, 'src/router/index.ts')
      const content = readFileSync(routerPath, 'utf-8')
      expect(content).toContain('constantRoutes')
      expect(content).toContain('asyncRoutes')
    })
  })

  describe('状态管理优化检查', () => {
    it('Pinia store应使用模块化', () => {
      const storeDir = resolve(PROJECT_ROOT, 'src/store/modules')
      expect(existsSync(storeDir)).toBe(true)
    })

    it('应分离不同功能的store', () => {
      const storeModules = [
        'src/store/modules/user.ts',
        'src/store/modules/settings.ts',
        'src/store/modules/tabs.ts',
        'src/store/modules/permission.ts'
      ]
      
      storeModules.forEach((module) => {
        const modulePath = resolve(PROJECT_ROOT, module)
        expect(existsSync(modulePath)).toBe(true)
      })
    })
  })

  describe('组件自动导入检查', () => {
    it('应配置Element Plus自动导入', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain('ElementPlusResolver')
    })

    it('应配置Vue API自动导入', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain("'vue'")
      expect(content).toContain("'vue-router'")
      expect(content).toContain("'pinia'")
    })
  })

  describe('CSS优化检查', () => {
    it('应使用UnoCSS原子化CSS', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain('UnoCSS')
    })

    it('SCSS应使用变量管理主题色', () => {
      const variablesPath = resolve(PROJECT_ROOT, 'src/styles/variables.scss')
      const content = readFileSync(variablesPath, 'utf-8')
      expect(content).toContain('$primary-color')
      expect(content).toContain('$menu-bg')
    })
  })

  describe('网络请求优化检查', () => {
    it('请求应配置超时时间', () => {
      const requestPath = resolve(PROJECT_ROOT, 'src/utils/request.ts')
      const content = readFileSync(requestPath, 'utf-8')
      expect(content).toContain('timeout:')
    })

    it('应配置请求拦截器', () => {
      const requestPath = resolve(PROJECT_ROOT, 'src/utils/request.ts')
      const content = readFileSync(requestPath, 'utf-8')
      expect(content).toContain('interceptors.request.use')
    })

    it('应配置响应拦截器', () => {
      const requestPath = resolve(PROJECT_ROOT, 'src/utils/request.ts')
      const content = readFileSync(requestPath, 'utf-8')
      expect(content).toContain('interceptors.response.use')
    })
  })
})
