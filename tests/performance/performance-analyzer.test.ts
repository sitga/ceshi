import { performance } from 'perf_hooks'
import fs from 'fs'
import path from 'path'

export interface PerformanceMetric {
  name: string
  value: number
  unit: string
  threshold: number
  passed: boolean
  recommendation?: string
}

export interface LoadTimeAnalysis {
  resource: string
  estimatedSize: number
  priority: 'high' | 'medium' | 'low'
  loadStrategy: string
}

export interface RoutePerformance {
  route: string
  chunkSize: number
  loadTime: number
  components: number
}

export class PerformanceAnalyzer {
  private projectRoot: string
  private metrics: PerformanceMetric[] = []

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot
  }

  analyzeBundleSize(): PerformanceMetric[] {
    const metrics: PerformanceMetric[] = []
    const distPath = path.join(this.projectRoot, 'dist')

    if (!fs.existsSync(distPath)) {
      metrics.push({
        name: 'Bundle Analysis',
        value: 0,
        unit: 'bytes',
        threshold: 0,
        passed: false,
        recommendation: 'Run build first to analyze bundle'
      })
      return metrics
    }

    const jsFiles = this.findFiles(distPath, '.js')
    const cssFiles = this.findFiles(distPath, '.css')

    const totalJsSize = jsFiles.reduce((sum, f) => sum + fs.statSync(f).size, 0)
    const totalCssSize = cssFiles.reduce((sum, f) => sum + fs.statSync(f).size, 0)

    metrics.push({
      name: 'Total JS Bundle Size',
      value: totalJsSize,
      unit: 'bytes',
      threshold: 500 * 1024,
      passed: totalJsSize < 500 * 1024,
      recommendation: totalJsSize > 500 * 1024
        ? 'Consider code splitting and lazy loading to reduce bundle size'
        : undefined
    })

    metrics.push({
      name: 'Total CSS Size',
      value: totalCssSize,
      unit: 'bytes',
      threshold: 100 * 1024,
      passed: totalCssSize < 100 * 1024,
      recommendation: totalCssSize > 100 * 1024
        ? 'Consider purging unused CSS styles'
        : undefined
    })

    const mainBundle = jsFiles.find(f => path.basename(f).includes('index'))
    if (mainBundle) {
      const mainSize = fs.statSync(mainBundle).size
      metrics.push({
        name: 'Main Bundle Size',
        value: mainSize,
        unit: 'bytes',
        threshold: 200 * 1024,
        passed: mainSize < 200 * 1024,
        recommendation: mainSize > 200 * 1024
          ? 'Main bundle is too large, extract vendor chunks'
          : undefined
      })
    }

    return metrics
  }

  analyzeRouteChunks(): RoutePerformance[] {
    const routes: RoutePerformance[] = []
    const distPath = path.join(this.projectRoot, 'dist/assets')

    if (!fs.existsSync(distPath)) {
      return routes
    }

    const jsFiles = this.findFiles(distPath, '.js')

    for (const file of jsFiles) {
      const fileName = path.basename(file)
      const size = fs.statSync(file).size

      if (fileName.includes('dashboard') || fileName.includes('user') || fileName.includes('role') || fileName.includes('menu')) {
        routes.push({
          route: fileName.replace(/-\w+\.js$/, ''),
          chunkSize: size,
          loadTime: this.estimateLoadTime(size),
          components: 0
        })
      }
    }

    return routes
  }

  private estimateLoadTime(sizeInBytes: number): number {
    const slow3G = 500 * 1024
    const fast3G = 1.5 * 1024 * 1024
    const averageSpeed = (slow3G + fast3G) / 2
    return (sizeInBytes / averageSpeed) * 1000
  }

  analyzeAssetOptimization(): PerformanceMetric[] {
    const metrics: PerformanceMetric[] = []
    const distPath = path.join(this.projectRoot, 'dist')

    if (!fs.existsSync(distPath)) {
      return metrics
    }

    const images = this.findFiles(distPath, '.png')
      .concat(this.findFiles(distPath, '.jpg'))
      .concat(this.findFiles(distPath, '.jpeg'))

    for (const img of images) {
      const size = fs.statSync(img).size
      if (size > 100 * 1024) {
        metrics.push({
          name: `Image: ${path.basename(img)}`,
          value: size,
          unit: 'bytes',
          threshold: 100 * 1024,
          passed: false,
          recommendation: 'Optimize image or use WebP format'
        })
      }
    }

    const svgFiles = this.findFiles(distPath, '.svg')
    for (const svg of svgFiles) {
      const size = fs.statSync(svg).size
      if (size > 50 * 1024) {
        metrics.push({
          name: `SVG: ${path.basename(svg)}`,
          value: size,
          unit: 'bytes',
          threshold: 50 * 1024,
          passed: false,
          recommendation: 'Optimize SVG or convert to icon font'
        })
      }
    }

    return metrics
  }

  analyzeCodeSplitting(): { chunks: number; lazyRoutes: number; recommendations: string[] } {
    const recommendations: string[] = []
    const distPath = path.join(this.projectRoot, 'dist')

    if (!fs.existsSync(distPath)) {
      return { chunks: 0, lazyRoutes: 0, recommendations: ['Run build first'] }
    }

    const jsFiles = this.findFiles(distPath, '.js')
    const chunks = jsFiles.length

    const lazyRoutes = jsFiles.filter(f => {
      const name = path.basename(f)
      return !name.includes('index') && !name.includes('vendor')
    }).length

    if (chunks < 3) {
      recommendations.push('Consider more aggressive code splitting')
    }

    if (lazyRoutes === 0) {
      recommendations.push('No lazy-loaded route chunks detected')
    }

    return { chunks, lazyRoutes, recommendations }
  }

  analyzeMemoryUsage(): PerformanceMetric[] {
    const metrics: PerformanceMetric[] = []
    const memory = process.memoryUsage()

    metrics.push({
      name: 'Heap Used',
      value: memory.heapUsed,
      unit: 'bytes',
      threshold: 100 * 1024 * 1024,
      passed: memory.heapUsed < 100 * 1024 * 1024
    })

    metrics.push({
      name: 'Heap Total',
      value: memory.heapTotal,
      unit: 'bytes',
      threshold: 200 * 1024 * 1024,
      passed: memory.heapTotal < 200 * 1024 * 1024
    })

    metrics.push({
      name: 'RSS',
      value: memory.rss,
      unit: 'bytes',
      threshold: 300 * 1024 * 1024,
      passed: memory.rss < 300 * 1024 * 1024
    })

    return metrics
  }

  private findFiles(dir: string, ext: string): string[] {
    const files: string[] = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        files.push(...this.findFiles(fullPath, ext))
      } else if (entry.name.endsWith(ext)) {
        files.push(fullPath)
      }
    }

    return files
  }

  generateLoadTimeEstimates(): LoadTimeAnalysis[] {
    const analyses: LoadTimeAnalysis[] = []
    const distPath = path.join(this.projectRoot, 'dist')

    if (!fs.existsSync(distPath)) {
      return analyses
    }

    const jsFiles = this.findFiles(distPath, '.js')
    const cssFiles = this.findFiles(distPath, '.css')

    for (const file of [...jsFiles, ...cssFiles]) {
      const size = fs.statSync(file).size
      const fileName = path.basename(file)
      const isJs = file.endsWith('.js')

      analyses.push({
        resource: fileName,
        estimatedSize: size,
        priority: fileName.includes('index') || fileName.includes('main') ? 'high' : 'medium',
        loadStrategy: isJs ? 'script' : 'stylesheet'
      })
    }

    return analyses.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })
  }
}

export function analyzeViteConfig(projectRoot: string): { optimizations: string[]; issues: string[] } {
  const optimizations: string[] = []
  const issues: string[] = []

  const viteConfigPath = path.join(projectRoot, 'vite.config.ts')
  if (!fs.existsSync(viteConfigPath)) {
    issues.push('vite.config.ts not found')
    return { optimizations, issues }
  }

  const content = fs.readFileSync(viteConfigPath, 'utf-8')

  if (content.includes('build:')) {
    optimizations.push('Custom build configuration found')
  }

  if (!content.includes('manualChunks') && !content.includes('splitVendorChunkPlugin')) {
    issues.push('No manual chunk splitting configured')
    optimizations.push('Consider adding manualChunks for better caching')
  }

  if (!content.includes('rollupOptions')) {
    issues.push('No rollup options configured')
  }

  if (!content.includes('terserOptions') && !content.includes('minify')) {
    optimizations.push('Default minification enabled')
  }

  return { optimizations, issues }
}

export function checkLazyLoading(projectRoot: string): { routes: string[]; issues: string[] } {
  const issues: string[] = []
  const routes: string[] = []

  const routerPath = path.join(projectRoot, 'src/router/index.ts')
  if (!fs.existsSync(routerPath)) {
    issues.push('Router file not found')
    return { routes, issues }
  }

  const content = fs.readFileSync(routerPath, 'utf-8')

  const lazyImportRegex = /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g
  let match
  while ((match = lazyImportRegex.exec(content)) !== null) {
    routes.push(match[1])
  }

  if (routes.length === 0) {
    issues.push('No lazy-loaded routes detected')
  }

  return { routes, issues }
}
