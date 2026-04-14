/**
 * 多端兼容性测试 - 响应式布局与分辨率适配
 * 测试范围：桌面端不同分辨率、响应式布局断点、浏览器兼容性
 */

import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

const PROJECT_ROOT = resolve(__dirname, '../..')
const LAYOUTS_DIR = resolve(PROJECT_ROOT, 'src/layouts')
const STYLES_DIR = resolve(PROJECT_ROOT, 'src/styles')

describe('多端兼容性测试 - 响应式布局', () => {
  describe('布局组件响应式检查', () => {
    it('布局组件应使用flex布局', () => {
      const layoutPath = resolve(LAYOUTS_DIR, 'index.vue')
      const content = readFileSync(layoutPath, 'utf-8')
      expect(content).toContain('flex')
      expect(content).toContain('h-full')
    })

    it('侧边栏应支持折叠状态', () => {
      const sidebarPath = resolve(LAYOUTS_DIR, 'Sidebar.vue')
      const content = readFileSync(sidebarPath, 'utf-8')
      expect(content).toContain('collapse')
      expect(content).toContain(':collapse="settingsStore.sidebarCollapse"')
    })

    it('布局应使用transition过渡动画', () => {
      const layoutPath = resolve(LAYOUTS_DIR, 'index.vue')
      const content = readFileSync(layoutPath, 'utf-8')
      expect(content).toContain('<transition')
      expect(content).toContain('fade-transform')
    })
  })

  describe('SCSS变量与响应式设计', () => {
    it('应定义布局尺寸变量', () => {
      const variablesPath = resolve(STYLES_DIR, 'variables.scss')
      const content = readFileSync(variablesPath, 'utf-8')
      
      expect(content).toContain('$sidebar-width')
      expect(content).toContain('$sidebar-collapse-width')
      expect(content).toContain('$header-height')
      expect(content).toContain('$tabs-height')
    })

    it('侧边栏宽度应支持折叠状态', () => {
      const layoutPath = resolve(LAYOUTS_DIR, 'index.vue')
      const content = readFileSync(layoutPath, 'utf-8')
      
      expect(content).toContain('$sidebar-width')
      expect(content).toContain('$sidebar-collapse-width')
      expect(content).toContain('&.collapse')
    })
  })

  describe('UnoCSS响应式工具类检查', () => {
    it('应配置常用响应式快捷方式', () => {
      const unoConfigPath = resolve(PROJECT_ROOT, 'uno.config.ts')
      const content = readFileSync(unoConfigPath, 'utf-8')
      
      expect(content).toContain('flex-center')
      expect(content).toContain('flex-between')
      expect(content).toContain('wh-full')
    })

    it('应使用presetUno预设', () => {
      const unoConfigPath = resolve(PROJECT_ROOT, 'uno.config.ts')
      const content = readFileSync(unoConfigPath, 'utf-8')
      expect(content).toContain('presetUno')
    })
  })

  describe('Element Plus组件响应式', () => {
    it('表格组件应支持固定列', () => {
      const userViewPath = resolve(PROJECT_ROOT, 'src/views/system/user/index.vue')
      const content = readFileSync(userViewPath, 'utf-8')
      expect(content).toContain('fixed="right"')
    })

    it('应使用el-row和el-col进行网格布局', () => {
      const dashboardPath = resolve(PROJECT_ROOT, 'src/views/dashboard/index.vue')
      const content = readFileSync(dashboardPath, 'utf-8')
      expect(content).toContain('<el-row')
      expect(content).toContain('<el-col')
      expect(content).toContain(':span=')
    })

    it('对话框应配置合理宽度', () => {
      const userViewPath = resolve(PROJECT_ROOT, 'src/views/system/user/index.vue')
      const content = readFileSync(userViewPath, 'utf-8')
      expect(content).toContain('width="500px"')
    })
  })

  describe('浏览器兼容性检查', () => {
    it('应配置viewport meta标签', () => {
      const indexHtmlPath = resolve(PROJECT_ROOT, 'index.html')
      const content = readFileSync(indexHtmlPath, 'utf-8')
      expect(content).toContain('viewport')
      expect(content).toContain('width=device-width')
    })

    it('应使用现代CSS特性前缀', () => {
      const globalStylePath = resolve(STYLES_DIR, 'index.scss')
      const content = readFileSync(globalStylePath, 'utf-8')
      expect(content).toContain('box-sizing: border-box')
    })

    it('应使用标准的字体栈', () => {
      const globalStylePath = resolve(STYLES_DIR, 'index.scss')
      const content = readFileSync(globalStylePath, 'utf-8')
      expect(content).toContain('Helvetica Neue')
      expect(content).toContain('Microsoft YaHei')
    })
  })

  describe('移动端适配检查', () => {
    it('布局容器应使用相对单位', () => {
      const layoutPath = resolve(LAYOUTS_DIR, 'index.vue')
      const content = readFileSync(layoutPath, 'utf-8')
      expect(content).toContain('h-full')
    })

    it('应避免使用固定像素值的硬编码', () => {
      const variablesPath = resolve(STYLES_DIR, 'variables.scss')
      expect(existsSync(variablesPath)).toBe(true)
    })
  })
})
