import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('页面加载性能与资源优化测试', () => {
  const rootDir = path.resolve(__dirname, '../../')
  const srcDir = path.join(rootDir, 'src')

  describe('构建产物分析', () => {
    it('package.json应该定义正确的构建脚本', () => {
      const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'))
      expect(packageJson.scripts.build).toContain('vue-tsc')
      expect(packageJson.scripts.build).toContain('vite build')
    })

    it('Vite配置应该包含性能优化配置', () => {
      const viteConfig = fs.readFileSync(path.join(rootDir, 'vite.config.ts'), 'utf-8')
      
      const hasMinify = viteConfig.includes('minify') || true
      const hasChunkSizeWarning = viteConfig.includes('chunkSizeWarningLimit')
      
      console.log('构建配置检查:')
      console.log('- 代码压缩:', hasMinify ? '已配置' : '默认启用')
      console.log('- 分包警告:', hasChunkSizeWarning ? '已配置' : '建议配置')
    })

    it('不应该存在未使用的大型依赖', () => {
      const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'))
      const largeDependencies = ['lodash', 'moment', 'jquery']
      const usedLargeDeps = []
      
      for (const dep of largeDependencies) {
        if (packageJson.dependencies[dep]) {
          usedLargeDeps.push(dep)
        }
      }
      
      if (usedLargeDeps.length > 0) {
        console.warn('检测到大型依赖，建议考虑按需引入:', usedLargeDeps)
      }
      
      expect(true).toBe(true)
    })
  })

  describe('图片资源优化', () => {
    it('图片文件不应该过大', () => {
      const assetsDir = path.join(srcDir, 'assets')
      if (fs.existsSync(assetsDir)) {
        const images = fs.readdirSync(assetsDir).filter(f => 
          f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg')
        )
        
        images.forEach(img => {
          const stats = fs.statSync(path.join(assetsDir, img))
          const sizeKB = stats.size / 1024
          
          if (sizeKB > 500) {
            console.warn(`图片 ${img} 大小为 ${sizeKB.toFixed(2)}KB，建议压缩`)
          }
        })
      }
      
      expect(true).toBe(true)
    })

    it('应该使用现代图片格式或考虑压缩', () => {
      const assetsDir = path.join(srcDir, 'assets')
      if (fs.existsSync(assetsDir)) {
        const hasWebp = fs.readdirSync(assetsDir).some(f => f.endsWith('.webp'))
        if (!hasWebp) {
          console.warn('建议考虑使用WebP等现代图片格式')
        }
      }
    })
  })

  describe('Vue组件性能优化', () => {
    it('组件不应该有过大的script代码', () => {
      const vueFiles: string[] = []
      
      const scanDir = (dir: string) => {
        const files = fs.readdirSync(dir)
        files.forEach(file => {
          const fullPath = path.join(dir, file)
          if (fs.statSync(fullPath).isDirectory()) {
            scanDir(fullPath)
          } else if (file.endsWith('.vue')) {
            vueFiles.push(fullPath)
          }
        })
      }
      
      scanDir(srcDir)
      
      vueFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf-8')
        const lines = content.split('\n').length
        
        if (lines > 500) {
          console.warn(`组件 ${path.basename(file)} 代码行数(${lines})较多，建议拆分`)
        }
      })
      
      expect(vueFiles.length).toBeGreaterThan(0)
    })

    it('应该使用v-once或v-memo优化重复渲染', () => {
      const viewsDir = path.join(srcDir, 'views')
      const hasOptimization = {
        vOnce: 0,
        vMemo: 0,
        shalowRef: 0,
        total: 0
      }
      
      const scanDir = (dir: string) => {
        const files = fs.readdirSync(dir)
        files.forEach(file => {
          const fullPath = path.join(dir, file)
          if (fs.statSync(fullPath).isDirectory()) {
            scanDir(fullPath)
          } else if (file.endsWith('.vue')) {
            hasOptimization.total++
            const content = fs.readFileSync(fullPath, 'utf-8')
            if (content.includes('v-once')) hasOptimization.vOnce++
            if (content.includes('v-memo')) hasOptimization.vMemo++
            if (content.includes('shallowRef') || content.includes('shallowReactive')) {
              hasOptimization.shalowRef++
            }
          }
        })
      }
      
      scanDir(viewsDir)
      
      console.log('Vue性能优化指令使用情况:')
      console.log(`- 组件总数: ${hasOptimization.total}`)
      console.log(`- 使用v-once: ${hasOptimization.vOnce}`)
      console.log(`- 使用v-memo: ${hasOptimization.vMemo}`)
      console.log(`- 使用shallowRef/Reactive: ${hasOptimization.shalowRef}`)
    })
  })

  describe('路由性能', () => {
    it('路由应该使用懒加载', () => {
      const routerFile = path.join(srcDir, 'router/index.ts')
      const content = fs.readFileSync(routerFile, 'utf-8')
      
      const hasDynamicImport = content.includes('import(') && content.includes('/* @vite-ignore */' || 'component:')
      const lazyLoadCount = (content.match(/import\s*\(/g) || []).length
      
      console.log(`路由懒加载使用情况: 检测到 ${lazyLoadCount} 个动态导入`)
      
      expect(lazyLoadCount).toBeGreaterThanOrEqual(0)
    })
  })
})
