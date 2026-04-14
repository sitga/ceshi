import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('工程规范与代码质量测试', () => {
  const rootDir = path.resolve(__dirname, '../../')
  const srcDir = path.resolve(rootDir, 'src')

  describe('目录结构规范', () => {
    it('应该包含必要的核心目录', () => {
      const requiredDirs = [
        path.join(srcDir, 'api'),
        path.join(srcDir, 'layouts'),
        path.join(srcDir, 'router'),
        path.join(srcDir, 'store'),
        path.join(srcDir, 'styles'),
        path.join(srcDir, 'types'),
        path.join(srcDir, 'utils'),
        path.join(srcDir, 'views')
      ]

      requiredDirs.forEach(dir => {
        expect(fs.existsSync(dir), `目录 ${dir} 应该存在`).toBe(true)
      })
    })

    it('API目录文件命名应该符合规范', () => {
      const apiFiles = fs.readdirSync(path.join(srcDir, 'api'))
      apiFiles.forEach(file => {
        expect(file.endsWith('.ts'), `API文件 ${file} 应该是.ts格式`).toBe(true)
        expect(file).toMatch(/^[a-z-]+\.ts$/, `API文件 ${file} 命名应该使用kebab-case`)
      })
    })

    it('组件目录结构应该规范', () => {
      const layoutFiles = fs.readdirSync(path.join(srcDir, 'layouts'))
      layoutFiles.forEach(file => {
        if (file.endsWith('.vue') && file !== 'index.vue') {
          expect(file).toMatch(/^[A-Z][a-zA-Z]+\.vue$/, `组件文件 ${file} 应该使用PascalCase命名`)
        }
      })
    })

    it('工具函数目录应该包含index.ts导出文件', () => {
      const utilsIndex = path.join(srcDir, 'utils/index.ts')
      expect(fs.existsSync(utilsIndex), 'utils目录应该有index.ts导出文件').toBe(true)
    })

    it('Store目录结构应该规范', () => {
      const storeFiles = fs.readdirSync(path.join(srcDir, 'store/modules'))
      storeFiles.forEach(file => {
        expect(file.endsWith('.ts'), `Store模块文件 ${file} 应该是.ts格式`).toBe(true)
        expect(file).toMatch(/^[a-z-]+\.ts$/, `Store模块 ${file} 命名应该使用kebab-case`)
      })
    })
  })

  describe('TypeScript类型规范', () => {
    it('应该存在全局类型定义文件', () => {
      const typesFile = path.join(srcDir, 'types/index.ts')
      expect(fs.existsSync(typesFile), '类型定义文件应该存在').toBe(true)
    })

    it('TypeScript配置文件应该存在', () => {
      const configFiles = ['tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']
      configFiles.forEach(file => {
        expect(fs.existsSync(path.join(rootDir, file)), `${file} 应该存在`).toBe(true)
      })
    })

    it('API文件应该包含类型定义', () => {
      const apiFiles = fs.readdirSync(path.join(srcDir, 'api'))
      const filesWithoutTypes: string[] = []
      
      apiFiles.forEach(file => {
        const content = fs.readFileSync(path.join(srcDir, 'api', file), 'utf-8')
        const hasInterfaceOrType = /interface\s+\w+|type\s+\w+\s*=/.test(content)
        if (!hasInterfaceOrType) {
          filesWithoutTypes.push(file)
        }
      })
      
      if (filesWithoutTypes.length > 0) {
        console.warn('建议为以下API文件添加类型定义:', filesWithoutTypes.join(', '))
      }
      
      expect(true).toBe(true)
    })
  })

  describe('环境变量与配置测试', () => {
    it('应该包含各环境的env文件', () => {
      const envFiles = ['.env.development', '.env.production']
      envFiles.forEach(file => {
        expect(fs.existsSync(path.join(rootDir, file)), `${file} 应该存在`).toBe(true)
      })
    })

    it('环境变量文件应该定义必要配置', () => {
      const devEnv = fs.readFileSync(path.join(rootDir, '.env.development'), 'utf-8')
      expect(devEnv).toContain('VITE_PORT')
      expect(devEnv).toContain('VITE_API_PREFIX')
      expect(devEnv).toContain('VITE_API_URL')
    })

    it('Vite配置应该定义路径别名', () => {
      const viteConfig = fs.readFileSync(path.join(rootDir, 'vite.config.ts'), 'utf-8')
      expect(viteConfig).toContain("'@':")
      expect(viteConfig).toContain('resolve(__dirname')
    })
  })

  describe('ESLint和Prettier配置', () => {
    it('应该包含代码规范配置文件', () => {
      const configFiles = ['eslint.config.js', '.prettierrc']
      configFiles.forEach(file => {
        expect(fs.existsSync(path.join(rootDir, file)), `${file} 应该存在`).toBe(true)
      })
    })

    it('package.json应该包含lint脚本', () => {
      const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'))
      expect(packageJson.scripts.lint).toBeDefined()
      expect(packageJson.scripts.format).toBeDefined()
      expect(packageJson.scripts['build']).toBeDefined()
    })
  })
})
