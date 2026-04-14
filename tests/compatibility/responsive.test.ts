export interface ViewportConfig {
  name: string
  width: number
  height: number
  deviceScaleFactor: number
  isMobile: boolean
  hasTouch: boolean
}

export interface LayoutIssue {
  viewport: string
  element: string
  issue: string
  severity: 'critical' | 'warning' | 'info'
  suggestion: string
}

export interface ResponsiveTestResult {
  viewport: ViewportConfig
  passed: boolean
  issues: LayoutIssue[]
  screenshots?: string
}

export const DESKTOP_VIEWPORTS: ViewportConfig[] = [
  { name: '4K', width: 3840, height: 2160, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: '2K', width: 2560, height: 1440, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'Full HD', width: 1920, height: 1080, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'HD+', width: 1600, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'HD', width: 1366, height: 768, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'WXGA', width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'WXGA-720', width: 1280, height: 720, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'XGA', width: 1024, height: 768, deviceScaleFactor: 1, isMobile: false, hasTouch: false }
]

export const TABLET_VIEWPORTS: ViewportConfig[] = [
  { name: 'iPad Pro 12.9', width: 1024, height: 1366, deviceScaleFactor: 2, isMobile: false, hasTouch: true },
  { name: 'iPad Pro 11', width: 834, height: 1194, deviceScaleFactor: 2, isMobile: false, hasTouch: true },
  { name: 'iPad Air', width: 820, height: 1180, deviceScaleFactor: 2, isMobile: false, hasTouch: true },
  { name: 'iPad Mini', width: 768, height: 1024, deviceScaleFactor: 2, isMobile: false, hasTouch: true },
  { name: 'Surface Pro', width: 912, height: 1368, deviceScaleFactor: 1.5, isMobile: false, hasTouch: true },
  { name: 'Galaxy Tab S7', width: 800, height: 1280, deviceScaleFactor: 1.5, isMobile: false, hasTouch: true }
]

export const MOBILE_VIEWPORTS: ViewportConfig[] = [
  { name: 'iPhone 14 Pro Max', width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  { name: 'iPhone 14 Pro', width: 393, height: 852, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  { name: 'iPhone 14', width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  { name: 'iPhone SE', width: 375, height: 667, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  { name: 'Pixel 7 Pro', width: 412, height: 915, deviceScaleFactor: 3.5, isMobile: true, hasTouch: true },
  { name: 'Pixel 7', width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true },
  { name: 'Galaxy S21', width: 360, height: 800, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  { name: 'Galaxy Fold', width: 280, height: 653, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
]

export class ResponsiveLayoutTester {
  private breakpoints: Map<string, number>

  constructor() {
    this.breakpoints = new Map([
      ['xs', 0],
      ['sm', 576],
      ['md', 768],
      ['lg', 992],
      ['xl', 1200],
      ['xxl', 1400]
    ])
  }

  getBreakpoint(width: number): string {
    let current = 'xs'
    for (const [name, value] of this.breakpoints) {
      if (width >= value) {
        current = name
      }
    }
    return current
  }

  analyzeLayoutRules(cssContent: string): { issues: LayoutIssue[]; mediaQueries: string[] } {
    const issues: LayoutIssue[] = []
    const mediaQueries: string[] = []

    const mediaQueryRegex = /@media\s*\([^)]+\)/g
    const matches = cssContent.match(mediaQueryRegex) || []
    mediaQueries.push(...matches)

    if (cssContent.includes('width: 1920px') || cssContent.includes('width: 1366px')) {
      issues.push({
        viewport: 'all',
        element: 'CSS',
        issue: 'Hardcoded pixel widths detected',
        severity: 'warning',
        suggestion: 'Use relative units (%, vw, rem) instead of fixed pixels'
      })
    }

    if (!cssContent.includes('overflow') && cssContent.includes('width: 100%')) {
      issues.push({
        viewport: 'mobile',
        element: 'body',
        issue: 'Potential horizontal scroll on mobile',
        severity: 'warning',
        suggestion: 'Add overflow-x: hidden to prevent horizontal scroll'
      })
    }

    return { issues, mediaQueries }
  }

  checkSidebarBehavior(width: number): LayoutIssue[] {
    const issues: LayoutIssue[] = []

    if (width < 768) {
      issues.push({
        viewport: `${width}px`,
        element: 'Sidebar',
        issue: 'Sidebar should collapse or hide on mobile devices',
        severity: 'warning',
        suggestion: 'Implement drawer/modal pattern for mobile sidebar'
      })
    }

    if (width < 1024 && width >= 768) {
      issues.push({
        viewport: `${width}px`,
        element: 'Sidebar',
        issue: 'Consider collapsible sidebar for tablet devices',
        severity: 'info',
        suggestion: 'Add toggle button for sidebar visibility'
      })
    }

    return issues
  }

  checkTableResponsiveness(width: number): LayoutIssue[] {
    const issues: LayoutIssue[] = []

    if (width < 768) {
      issues.push({
        viewport: `${width}px`,
        element: 'Tables',
        issue: 'Tables may overflow on small screens',
        severity: 'critical',
        suggestion: 'Implement horizontal scroll wrapper or card layout for mobile'
      })
    }

    return issues
  }

  checkFormLayout(width: number): LayoutIssue[] {
    const issues: LayoutIssue[] = []

    if (width < 576) {
      issues.push({
        viewport: `${width}px`,
        element: 'Forms',
        issue: 'Form labels and inputs may not fit properly',
        severity: 'warning',
        suggestion: 'Use stacked layout for forms on mobile devices'
      })
    }

    return issues
  }

  checkNavigation(width: number): LayoutIssue[] {
    const issues: LayoutIssue[] = []

    if (width < 992) {
      issues.push({
        viewport: `${width}px`,
        element: 'Navigation',
        issue: 'Horizontal navigation may overflow',
        severity: 'warning',
        suggestion: 'Implement hamburger menu for smaller screens'
      })
    }

    return issues
  }

  testAllViewports(): ResponsiveTestResult[] {
    const results: ResponsiveTestResult[] = []
    const allViewports = [...DESKTOP_VIEWPORTS, ...TABLET_VIEWPORTS, ...MOBILE_VIEWPORTS]

    for (const viewport of allViewports) {
      const issues: LayoutIssue[] = [
        ...this.checkSidebarBehavior(viewport.width),
        ...this.checkTableResponsiveness(viewport.width),
        ...this.checkFormLayout(viewport.width),
        ...this.checkNavigation(viewport.width)
      ]

      results.push({
        viewport,
        passed: issues.filter(i => i.severity === 'critical').length === 0,
        issues
      })
    }

    return results
  }
}

export function analyzeCSSFiles(cssDir: string): { files: string[]; totalSize: number; issues: string[] } {
  const fs = require('fs')
  const path = require('path')
  const issues: string[] = []
  const files: string[] = []
  let totalSize = 0

  const scanDir = (dir: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        scanDir(fullPath)
      } else if (entry.name.endsWith('.css') || entry.name.endsWith('.scss')) {
        files.push(fullPath)
        const stat = fs.statSync(fullPath)
        totalSize += stat.size

        const content = fs.readFileSync(fullPath, 'utf-8')
        if (content.includes('!important')) {
          const count = (content.match(/!important/g) || []).length
          if (count > 5) {
            issues.push(`File ${entry.name} has ${count} !important declarations`)
          }
        }
      }
    }
  }

  if (fs.existsSync(cssDir)) {
    scanDir(cssDir)
  }

  return { files, totalSize, issues }
}
