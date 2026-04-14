/**
 * 构建与工程规范测试
 * 测试范围：TypeScript类型校验、打包构建、环境变量、路径别名
 */

import { describe, it, expect, beforeAll } from 'vitest'
import { execSync } from 'child_process'
import { existsSync, readFileSync } from 'fs'
import { resolve } from 'path'

const PROJECT_ROOT = resolve(__dirname, '../..')

describe('工程规范测试 - 构建与配置', () => {
  describe('TypeScript配置检查', () => {
    it('应存在主tsconfig.json文件', () => {
      const tsconfigPath = resolve(PROJECT_ROOT, 'tsconfig.json')
      expect(existsSync(tsconfigPath)).toBe(true)
    })

    it('应存在tsconfig.app.json文件', () => {
      const tsconfigAppPath = resolve(PROJECT_ROOT, 'tsconfig.app.json')
      expect(existsSync(tsconfigAppPath)).toBe(true)
    })

    it('应存在tsconfig.node.json文件', () => {
      const tsconfigNodePath = resolve(PROJECT_ROOT, 'tsconfig.node.json')
      expect(existsSync(tsconfigNodePath)).toBe(true)
    })

    it('tsconfig.app.json应配置路径别名@/*', () => {
      const tsconfigAppPath = resolve(PROJECT_ROOT, 'tsconfig.app.json')
      const content = readFileSync(tsconfigAppPath, 'utf-8')
      const config = JSON.parse(content)
      expect(config.compilerOptions.paths).toBeDefined()
      expect(config.compilerOptions.paths['@/*']).toBeDefined()
      expect(config.compilerOptions.paths['@/*'][0]).toBe('src/*')
    })

    it('应继承@vue/tsconfig配置', () => {
      const tsconfigAppPath = resolve(PROJECT_ROOT, 'tsconfig.app.json')
      const content = readFileSync(tsconfigAppPath, 'utf-8')
      expect(content).toContain('@vue/tsconfig/tsconfig.dom.json')
    })
  })

  describe('环境变量配置检查', () => {
    it('应存在.env.development文件', () => {
      const envPath = resolve(PROJECT_ROOT, '.env.development')
      expect(existsSync(envPath)).toBe(true)
    })

    it('应存在.env.production文件', () => {
      const envPath = resolve(PROJECT_ROOT, '.env.production')
      expect(existsSync(envPath)).toBe(true)
    })

    it('环境变量应包含必要的VITE_前缀配置', () => {
      const devEnvPath = resolve(PROJECT_ROOT, '.env.development')
      const prodEnvPath = resolve(PROJECT_ROOT, '.env.production')
      
      const devContent = readFileSync(devEnvPath, 'utf-8')
      const prodContent = readFileSync(prodEnvPath, 'utf-8')
      
      // 检查必要的变量
      expect(devContent).toContain('VITE_PORT=')
      expect(devContent).toContain('VITE_API_PREFIX=')
      expect(devContent).toContain('VITE_API_URL=')
      expect(devContent).toContain('VITE_TITLE=')
      
      expect(prodContent).toContain('VITE_API_PREFIX=')
      expect(prodContent).toContain('VITE_API_URL=')
    })
  })

  describe('Vite配置检查', () => {
    it('应存在vite.config.ts文件', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      expect(existsSync(viteConfigPath)).toBe(true)
    })

    it('Vite配置应包含路径别名@', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain("'@': resolve")
      expect(content).toContain("__dirname, 'src'")
    })

    it('Vite配置应包含Vue插件', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain("@vitejs/plugin-vue")
      expect(content).toContain("vue()")
    })

    it('Vite配置应包含UnoCSS插件', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain('UnoCSS')
    })

    it('Vite配置应包含自动导入插件', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain('unplugin-auto-import')
      expect(content).toContain('unplugin-vue-components')
    })

    it('Vite配置应包含SCSS全局变量', () => {
      const viteConfigPath = resolve(PROJECT_ROOT, 'vite.config.ts')
      const content = readFileSync(viteConfigPath, 'utf-8')
      expect(content).toContain('additionalData')
      expect(content).toContain('variables.scss')
    })
  })

  describe('ESLint与Prettier配置检查', () => {
    it('应存在eslint.config.js文件', () => {
      const eslintPath = resolve(PROJECT_ROOT, 'eslint.config.js')
      expect(existsSync(eslintPath)).toBe(true)
    })

    it('应存在.prettierrc文件', () => {
      const prettierPath = resolve(PROJECT_ROOT, '.prettierrc')
      expect(existsSync(prettierPath)).toBe(true)
    })

    it('ESLint配置应包含Vue和TypeScript支持', () => {
      const eslintPath = resolve(PROJECT_ROOT, 'eslint.config.js')
      const content = readFileSync(eslintPath, 'utf-8')
      expect(content).toContain('eslint-plugin-vue')
      expect(content).toContain('@typescript-eslint')
    })

    it('Prettier配置应包含基本规则', () => {
      const prettierPath = resolve(PROJECT_ROOT, '.prettierrc')
      const content = readFileSync(prettierPath, 'utf-8')
      const config = JSON.parse(content)
      expect(config.semi).toBeDefined()
      expect(config.singleQuote).toBeDefined()
      expect(config.tabWidth).toBeDefined()
    })
  })

  describe('UnoCSS配置检查', () => {
    it('应存在uno.config.ts文件', () => {
      const unoConfigPath = resolve(PROJECT_ROOT, 'uno.config.ts')
      expect(existsSync(unoConfigPath)).toBe(true)
    })

    it('UnoCSS应配置常用快捷方式', () => {
      const unoConfigPath = resolve(PROJECT_ROOT, 'uno.config.ts')
      const content = readFileSync(unoConfigPath, 'utf-8')
      expect(content).toContain('flex-center')
      expect(content).toContain('flex-between')
      expect(content).toContain('wh-full')
    })
  })

  describe('目录结构检查', () => {
    const requiredDirs = [
      'src/api',
      'src/assets',
      'src/layouts',
      'src/router',
      'src/store',
      'src/styles',
      'src/types',
      'src/utils',
      'src/views',
    ]

    requiredDirs.forEach((dir) => {
      it(`应存在${dir}目录`, () => {
        const dirPath = resolve(PROJECT_ROOT, dir)
        expect(existsSync(dirPath)).toBe(true)
      })
    })
  })

  describe('自动导入声明文件检查', () => {
    it('应存在auto-imports.d.ts文件', () => {
      const autoImportPath = resolve(PROJECT_ROOT, 'src/auto-imports.d.ts')
      expect(existsSync(autoImportPath)).toBe(true)
    })

    it('应存在components.d.ts文件', () => {
      const componentsPath = resolve(PROJECT_ROOT, 'src/components.d.ts')
      expect(existsSync(componentsPath)).toBe(true)
    })

    it('auto-imports.d.ts应包含Vue API声明', () => {
      const autoImportPath = resolve(PROJECT_ROOT, 'src/auto-imports.d.ts')
      const content = readFileSync(autoImportPath, 'utf-8')
      expect(content).toContain('const ref:')
      expect(content).toContain('const computed:')
      expect(content).toContain('const onMounted:')
    })
  })
})
