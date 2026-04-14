import { performance } from 'perf_hooks'

export interface PerformanceMetric {
  name: string
  duration: number
  timestamp: number
}

export interface MemoryUsage {
  heapUsed: number
  heapTotal: number
  external: number
  rss: number
}

export interface BrowserCompatibility {
  name: string
  version: string
  supported: boolean
  issues: string[]
}

export interface ResolutionTest {
  width: number
  height: number
  name: string
  layoutBreaks: boolean
  issues: string[]
}

export class PerformanceMonitor {
  private metrics: PerformanceMetric[] = []
  private startTime: number = 0

  start(): void {
    this.startTime = performance.now()
  }

  end(name: string): number {
    const duration = performance.now() - this.startTime
    this.metrics.push({
      name,
      duration,
      timestamp: Date.now()
    })
    return duration
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics]
  }

  getAverageDuration(name: string): number {
    const filtered = this.metrics.filter(m => m.name === name)
    if (filtered.length === 0) return 0
    return filtered.reduce((sum, m) => sum + m.duration, 0) / filtered.length
  }

  clear(): void {
    this.metrics = []
  }
}

export function getMemoryUsage(): MemoryUsage {
  const usage = process.memoryUsage()
  return {
    heapUsed: usage.heapUsed,
    heapTotal: usage.heapTotal,
    external: usage.external,
    rss: usage.rss
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function generateLargeDataSet<T>(count: number, generator: (index: number) => T): T[] {
  return Array.from({ length: count }, (_, index) => generator(index))
}

export const RESOLUTION_PRESETS: ResolutionTest[] = [
  { width: 1920, height: 1080, name: 'Full HD Desktop', layoutBreaks: false, issues: [] },
  { width: 1680, height: 1050, name: 'Standard Desktop', layoutBreaks: false, issues: [] },
  { width: 1440, height: 900, name: 'Medium Desktop', layoutBreaks: false, issues: [] },
  { width: 1366, height: 768, name: 'Laptop', layoutBreaks: false, issues: [] },
  { width: 1280, height: 720, name: 'HD Ready', layoutBreaks: false, issues: [] },
  { width: 1024, height: 768, name: 'iPad Landscape', layoutBreaks: false, issues: [] },
  { width: 768, height: 1024, name: 'iPad Portrait', layoutBreaks: false, issues: [] },
  { width: 414, height: 896, name: 'iPhone XR', layoutBreaks: false, issues: [] },
  { width: 375, height: 667, name: 'iPhone SE', layoutBreaks: false, issues: [] }
]

export const BROWSER_CONFIGS: BrowserCompatibility[] = [
  { name: 'Chrome', version: 'latest', supported: true, issues: [] },
  { name: 'Firefox', version: 'latest', supported: true, issues: [] },
  { name: 'Edge', version: 'latest', supported: true, issues: [] },
  { name: 'Safari', version: 'latest', supported: true, issues: [] }
]

export function measureAsync<T>(fn: () => Promise<T>): Promise<{ result: T; duration: number }> {
  return new Promise(async resolve => {
    const start = performance.now()
    const result = await fn()
    const duration = performance.now() - start
    resolve({ result, duration })
  })
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export interface CodeQualityIssue {
  file: string
  line?: number
  column?: number
  message: string
  severity: 'error' | 'warning' | 'info'
  rule?: string
}

export interface BuildAnalysis {
  totalSize: number
  chunks: Array<{
    name: string
    size: number
    modules: number
  }>
  warnings: string[]
  errors: string[]
  buildTime: number
}
