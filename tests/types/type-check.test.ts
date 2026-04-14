/**
 * TypeScript类型检查测试
 * 测试范围：类型定义完整性、接口规范、类型安全
 */

import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

const PROJECT_ROOT = resolve(__dirname, '../..')
const TYPES_DIR = resolve(PROJECT_ROOT, 'src/types')

describe('TypeScript类型检查', () => {
  describe('类型定义文件检查', () => {
    it('应存在types/index.ts文件', () => {
      const typesPath = resolve(TYPES_DIR, 'index.ts')
      expect(existsSync(typesPath)).toBe(true)
    })

    it('应定义UserInfo接口', () => {
      const typesPath = resolve(TYPES_DIR, 'index.ts')
      const content = readFileSync(typesPath, 'utf-8')
      expect(content).toContain('export interface UserInfo')
      expect(content).toContain('id: number')
      expect(content).toContain('username: string')
    })

    it('应定义MenuItem接口', () => {
      const typesPath = resolve(TYPES_DIR, 'index.ts')
      const content = readFileSync(typesPath, 'utf-8')
      expect(content).toContain('export interface MenuItem')
      expect(content).toContain('children?: MenuItem[]')
    })

    it('应定义HttpResponse泛型接口', () => {
      const typesPath = resolve(TYPES_DIR, 'index.ts')
      const content = readFileSync(typesPath, 'utf-8')
      expect(content).toContain('export interface HttpResponse<T = any>')
    })

    it('应定义PageQuery和PageResult接口', () => {
      const typesPath = resolve(TYPES_DIR, 'index.ts')
      const content = readFileSync(typesPath, 'utf-8')
      expect(content).toContain('export interface PageQuery')
      expect(content).toContain('export interface PageResult<T>')
    })
  })

  describe('Store类型检查', () => {
    it('UserStore应定义State接口', () => {
      const userStorePath = resolve(PROJECT_ROOT, 'src/store/modules/user.ts')
      const content = readFileSync(userStorePath, 'utf-8')
      expect(content).toContain('interface UserState')
    })

    it('SettingsStore应使用GlobalSettings类型', () => {
      const settingsStorePath = resolve(PROJECT_ROOT, 'src/store/modules/settings.ts')
      const content = readFileSync(settingsStorePath, 'utf-8')
      expect(content).toContain('GlobalSettings')
    })
  })

  describe('组件类型检查', () => {
    it('表单应使用FormInstance类型', () => {
      const userPath = resolve(PROJECT_ROOT, 'src/views/system/user/index.vue')
      const content = readFileSync(userPath, 'utf-8')
      expect(content).toContain('FormInstance')
      expect(content).toContain('FormRules')
    })

    it('应使用正确的Element Plus类型导入', () => {
      const userPath = resolve(PROJECT_ROOT, 'src/views/system/user/index.vue')
      const content = readFileSync(userPath, 'utf-8')
      expect(content).toContain('element-plus')
    })
  })

  describe('API类型检查', () => {
    it('请求工具应使用Axios类型', () => {
      const requestPath = resolve(PROJECT_ROOT, 'src/utils/request.ts')
      const content = readFileSync(requestPath, 'utf-8')
      expect(content).toContain('AxiosInstance')
      expect(content).toContain('AxiosRequestConfig')
      expect(content).toContain('AxiosResponse')
    })
  })

  describe('自动导入类型检查', () => {
    it('应存在auto-imports.d.ts声明文件', () => {
      const autoImportPath = resolve(PROJECT_ROOT, 'src/auto-imports.d.ts')
      expect(existsSync(autoImportPath)).toBe(true)
    })

    it('auto-imports.d.ts应声明全局类型', () => {
      const autoImportPath = resolve(PROJECT_ROOT, 'src/auto-imports.d.ts')
      const content = readFileSync(autoImportPath, 'utf-8')
      expect(content).toContain('declare global')
    })
  })

  describe('路由类型检查', () => {
    it('应导入RouteRecordRaw类型', () => {
      const routerPath = resolve(PROJECT_ROOT, 'src/router/index.ts')
      const content = readFileSync(routerPath, 'utf-8')
      expect(content).toContain('RouteRecordRaw')
    })
  })
})
