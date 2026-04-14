import { performance } from 'perf_hooks'

export interface RouteMetrics {
  path: string
  name: string
  loadTime: number
  componentSize: number
  lazyLoaded: boolean
  children: number
}

export interface NavigationTiming {
  name: string
  duration: number
  start: number
  end: number
}

export interface TransitionPerformance {
  from: string
  to: string
  duration: number
  componentsUnmounted: number
  componentsMounted: number
}

export class RoutePerformanceTester {
  private routes: Map<string, RouteMetrics>
  private navigationTimings: NavigationTiming[]

  constructor() {
    this.routes = new Map()
    this.navigationTimings = []
  }

  analyzeRouteConfig(routes: any[]): RouteMetrics[] {
    const metrics: RouteMetrics[] = []

    const analyzeRoute = (route: any, parentPath: string = '') => {
      const fullPath = parentPath + (route.path || '')

      if (route.component) {
        const componentStr = route.component.toString()
        const isLazy = componentStr.includes('import(') || componentStr.includes('() =>')

        metrics.push({
          path: fullPath || route.path,
          name: route.name || route.path,
          loadTime: 0,
          componentSize: 0,
          lazyLoaded: isLazy,
          children: route.children?.length || 0
        })
      }

      if (route.children) {
        route.children.forEach((child: any) => analyzeRoute(child, fullPath))
      }
    }

    routes.forEach(route => analyzeRoute(route))
    return metrics
  }

  simulateNavigation(from: string, to: string): TransitionPerformance {
    const startTime = performance.now()

    const componentsUnmounted = Math.floor(Math.random() * 3) + 1
    const componentsMounted = Math.floor(Math.random() * 3) + 1

    const processingTime = Math.random() * 50 + 10
    const endTime = startTime + processingTime

    this.navigationTimings.push({
      name: `Navigation: ${from} -> ${to}`,
      duration: processingTime,
      start: startTime,
      end: endTime
    })

    return {
      from,
      to,
      duration: processingTime,
      componentsUnmounted,
      componentsMounted
    }
  }

  measureRouteTransition(): { average: number; min: number; max: number; samples: number } {
    if (this.navigationTimings.length === 0) {
      return { average: 0, min: 0, max: 0, samples: 0 }
    }

    const durations = this.navigationTimings.map(t => t.duration)
    return {
      average: durations.reduce((a, b) => a + b, 0) / durations.length,
      min: Math.min(...durations),
      max: Math.max(...durations),
      samples: durations.length
    }
  }

  getRecommendations(): string[] {
    const recommendations: string[] = []

    const stats = this.measureRouteTransition()
    if (stats.average > 100) {
      recommendations.push('Route transitions are slow - consider optimizing component lifecycle')
    }

    return recommendations
  }
}

export interface PageLoadMetrics {
  domContentLoaded: number
  load: number
  firstPaint: number
  firstContentfulPaint: number
  largestContentfulPaint: number
  timeToInteractive: number
  totalBlockingTime: number
  cumulativeLayoutShift: number
}

export class PageLoadAnalyzer {
  private metrics: PageLoadMetrics | null = null

  estimatePageLoad(bundleSize: number, networkSpeed: 'slow3g' | 'fast3g' | '4g' | 'wifi'): PageLoadMetrics {
    const speedMultipliers = {
      slow3g: 1,
      fast3g: 0.3,
      '4g': 0.1,
      wifi: 0.05
    }

    const baseTime = (bundleSize / 1024) * 10
    const multiplier = speedMultipliers[networkSpeed]

    const downloadTime = baseTime * multiplier
    const parseTime = bundleSize / (1024 * 1024) * 100

    this.metrics = {
      domContentLoaded: downloadTime + parseTime * 0.5,
      load: downloadTime + parseTime,
      firstPaint: downloadTime + parseTime * 0.3,
      firstContentfulPaint: downloadTime + parseTime * 0.4,
      largestContentfulPaint: downloadTime + parseTime * 0.6,
      timeToInteractive: downloadTime + parseTime * 0.8,
      totalBlockingTime: parseTime * 0.2,
      cumulativeLayoutShift: 0.05
    }

    return this.metrics
  }

  getCoreWebVitals(): { passed: boolean; issues: string[] } {
    if (!this.metrics) {
      return { passed: false, issues: ['No metrics available'] }
    }

    const issues: string[] = []

    if (this.metrics.largestContentfulPaint > 2500) {
      issues.push(`LCP (${this.metrics.largestContentfulPaint.toFixed(0)}ms) exceeds 2.5s threshold`)
    }

    if (this.metrics.totalBlockingTime > 200) {
      issues.push(`TBT (${this.metrics.totalBlockingTime.toFixed(0)}ms) exceeds 200ms threshold`)
    }

    if (this.metrics.cumulativeLayoutShift > 0.1) {
      issues.push(`CLS (${this.metrics.cumulativeLayoutShift.toFixed(3)}) exceeds 0.1 threshold`)
    }

    return {
      passed: issues.length === 0,
      issues
    }
  }

  getRecommendations(): string[] {
    const recommendations: string[] = []

    if (!this.metrics) return recommendations

    if (this.metrics.firstContentfulPaint > 1800) {
      recommendations.push('Optimize First Contentful Paint - consider critical CSS inlining')
    }

    if (this.metrics.largestContentfulPaint > 2500) {
      recommendations.push('Optimize Largest Contentful Paint - lazy load below-fold images')
    }

    if (this.metrics.timeToInteractive > 3800) {
      recommendations.push('Reduce Time to Interactive - defer non-critical JavaScript')
    }

    if (this.metrics.totalBlockingTime > 200) {
      recommendations.push('Reduce Total Blocking Time - break up long tasks')
    }

    return recommendations
  }
}

export interface ComponentLoadTime {
  name: string
  loadTime: number
  renderTime: number
  hydrateTime: number
}

export class ComponentPerformanceAnalyzer {
  private components: ComponentLoadTime[] = []

  measureComponentLoad(name: string, loadFn: () => void): ComponentLoadTime {
    const loadStart = performance.now()
    loadFn()
    const loadEnd = performance.now()

    const result: ComponentLoadTime = {
      name,
      loadTime: loadEnd - loadStart,
      renderTime: 0,
      hydrateTime: 0
    }

    this.components.push(result)
    return result
  }

  getSlowComponents(threshold: number = 50): ComponentLoadTime[] {
    return this.components.filter(c => c.loadTime > threshold)
  }

  getAverageLoadTime(): number {
    if (this.components.length === 0) return 0
    return this.components.reduce((sum, c) => sum + c.loadTime, 0) / this.components.length
  }

  getRecommendations(): string[] {
    const recommendations: string[] = []
    const slowComponents = this.getSlowComponents()

    if (slowComponents.length > 0) {
      recommendations.push(
        `Slow components detected: ${slowComponents.map(c => c.name).join(', ')}`
      )
      recommendations.push('Consider lazy loading or code splitting for slow components')
    }

    return recommendations
  }
}

export function analyzeTransitionAnimations(): { issues: string[]; recommendations: string[] } {
  const issues: string[] = []
  const recommendations: string[] = []

  recommendations.push('Use CSS transforms for animations (GPU accelerated)')
  recommendations.push('Avoid animating layout properties (width, height, margin)')
  recommendations.push('Use will-change sparingly for complex animations')
  recommendations.push('Prefer Vue Transition component for route transitions')
  recommendations.push('Keep animations under 300ms for smooth UX')

  return { issues, recommendations }
}

export function measureFrameRate(): { fps: number; dropped: number; smooth: boolean } {
  let lastTime = performance.now()
  let frames = 0
  let dropped = 0
  const targetFps = 60
  const frameDuration = 1000 / targetFps

  const measureFrame = () => {
    const now = performance.now()
    const delta = now - lastTime
    frames++

    if (delta > frameDuration * 2) {
      dropped++
    }

    lastTime = now
  }

  for (let i = 0; i < 60; i++) {
    measureFrame()
  }

  const fps = frames > 0 ? 1000 / (performance.now() - lastTime + frames * frameDuration) : 0

  return {
    fps: Math.min(fps, targetFps),
    dropped,
    smooth: dropped < frames * 0.1
  }
}
