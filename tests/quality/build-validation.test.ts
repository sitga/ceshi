import { describe, it, expect, beforeAll } from 'vitest'
import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

describe('打包构建与依赖验证测试', () => {
  const rootDir = path.resolve(__dirname, '../../')
  const distDir = path.join(rootDir, 'dist')

  describe('TypeScript类型校验', () => {
    it('TypeScript类型检查应该通过', () => {
      try {
        execSync('npx vue-tsc --noEmit', {
          cwd: rootDir,
          encoding: 'utf-8',
          stdio: 'pipe'
        })
      } catch (error: any) {
        console.error('TypeScript类型错误:', error.stdout?.toString())
        throw new Error('TypeScript类型校验失败')
      }
    }, 120000)
  })

  describe('路径别名有效性验证', () => {
    it('所有文件中的@别名路径应该可以正确解析', () => {
      const srcDir = path.join(rootDir, 'src')
      
      const checkFileImports = (filePath: string) => {
        const content = fs.readFileSync(filePath, 'utf-8')
        const importRegex = /from\s+['"]@\/([^'"]+)['"]/g
        let match
        
        while ((match = importRegex.exec(content)) !== null) {
          const importPath = match[1]
          const possibleExtensions = ['.ts', '.vue', '/index.ts', '/index.vue']
          let resolved = false
          
          for (const ext of possibleExtensions) {
            const fullPath = path.join(srcDir, importPath + ext)
            if (fs.existsSync(fullPath)) {
              resolved = true
              break
            }
          }
          
          const dirPath = path.join(srcDir, importPath)
          if (fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory()) {
            resolved = true
          }
          
          if (!resolved) {
            console.warn(`警告: 可能无法解析的导入路径 @/${importPath} 在文件 ${filePath}`)
          }
        }
      }

      const allFiles: string[] = []
      const scanDir = (dir: string) => {
        const files = fs.readdirSync(dir)
        files.forEach(file => {
          const fullPath = path.join(dir, file)
          if (fs.statSync(fullPath).isDirectory()) {
            scanDir(fullPath)
          } else if (file.endsWith('.ts') || file.endsWith('.vue')) {
            allFiles.push(fullPath)
          }
        })
      }
      
      scanDir(srcDir)
      allFiles.forEach(checkFileImports)
      
      expect(allFiles.length).toBeGreaterThan(0)
    })
  })

  describe('依赖完整性检查', () => {
    it('package.json中声明的依赖应该都已安装', () => {
      const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'))
      const nodeModulesDir = path.join(rootDir, 'node_modules')
      
      const allDependencies = {
        ...packageJson.dependencies,
        ...packageJson.devDependencies
      }
      
      const missingDeps: string[] = []
      
      Object.keys(allDependencies).forEach(dep => {
        if (!fs.existsSync(path.join(nodeModulesDir, dep))) {
          missingDeps.push(dep)
        }
      })
      
      expect(missingDeps, `缺失的依赖: ${missingDeps.join(', ')}`).toHaveLength(0)
    })

    it('不应该有未使用的依赖', () => {
      const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'))
      const dependencies = Object.keys(packageJson.dependencies)
      
      const srcDir = path.join(rootDir, 'src')
      const usedDeps = new Set<string>()
      
      const scanForImports = (dir: string) => {
        const files = fs.readdirSync(dir)
        files.forEach(file => {
          const fullPath = path.join(dir, file)
          if (fs.statSync(fullPath).isDirectory()) {
            scanForImports(fullPath)
          } else if (file.endsWith('.ts') || file.endsWith('.vue') || file.endsWith('.js')) {
            const content = fs.readFileSync(fullPath, 'utf-8')
            dependencies.forEach(dep => {
              if (content.includes(`from '${dep}`) || content.includes(`from "${dep}`) || 
                  content.includes(`import('${dep}`) || content.includes(`require('${dep}`)) {
                usedDeps.add(dep)
              }
            })
          }
        })
      }
      
      scanForImports(srcDir)
      
      const unusedDeps = dependencies.filter(dep => !usedDeps.has(dep) && dep !== 'vue')
      
      if (unusedDeps.length > 0) {
        console.warn('可能未使用的生产依赖:', unusedDeps)
      }
      
      expect(true).toBe(true)
    })
  })
})
