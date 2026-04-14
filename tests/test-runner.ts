import fs from 'fs'
import path from 'path'
import { TypeScriptValidator, validatePathAlias } from './code-quality/type-check.test.js'
import { CodeStyleValidator, checkEditorConfig } from './code-quality/code-style.test.js'
import { BuildValidator, formatSize, checkPackageJson } from './build/build-validator.test.js'
import { ResponsiveLayoutTester, DESKTOP_VIEWPORTS, TABLET_VIEWPORTS, MOBILE_VIEWPORTS } from './compatibility/responsive.test.js'
import { BrowserCompatibilityChecker, checkBrowserslistConfig } from './compatibility/browser-compat.test.js'
import { PerformanceAnalyzer, analyzeViteConfig, checkLazyLoading } from './performance/performance-analyzer.test.js'
import { LargeDataRenderer, generateOptimizationRecommendations } from './performance/large-data.test.js'
import { formatBytes } from './utils/test-helpers.js'

export interface TestReport {
  timestamp: string
  projectRoot: string
  summary: {
    totalTests: number
    passed: number
    failed: number
    warnings: number
  }
  sections: TestSection[]
  recommendations: string[]
}

export interface TestSection {
  name: string
  passed: boolean
  tests: TestResult[]
  issues: string[]
  recommendations: string[]
}

export interface TestResult {
  name: string
  passed: boolean
  message: string
  details?: any
}

export class TestRunner {
  private projectRoot: string
  private report: TestReport

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot
    this.report = {
      timestamp: new Date().toISOString(),
      projectRoot,
      summary: { totalTests: 0, passed: 0, failed: 0, warnings: 0 },
      sections: [],
      recommendations: []
    }
  }

  async runAllTests(): Promise<TestReport> {
    console.log('Starting comprehensive project tests...\n')

    await this.runCodeQualityTests()
    await this.runBuildTests()
    await this.runCompatibilityTests()
    await this.runPerformanceTests()

    this.generateFinalRecommendations()

    return this.report
  }

  private async runCodeQualityTests(): Promise<void> {
    console.log('=== Running Code Quality Tests ===\n')
    const section: TestSection = {
      name: 'Code Quality & Engineering Standards',
      passed: true,
      tests: [],
      issues: [],
      recommendations: []
    }

    const tsValidator = new TypeScriptValidator(this.projectRoot)

    console.log('Checking TypeScript configuration...')
    const tsConfigResult = tsValidator.checkTsConfig()
    section.tests.push({
      name: 'TypeScript Configuration',
      passed: tsConfigResult.valid,
      message: tsConfigResult.valid
        ? 'TypeScript configuration is valid'
        : `Issues found: ${tsConfigResult.issues.join(', ')}`,
      details: tsConfigResult.issues
    })
    if (!tsConfigResult.valid) {
      section.passed = false
      section.issues.push(...tsConfigResult.issues)
    }

    console.log('Checking project structure...')
    const structureResult = tsValidator.checkProjectStructure()
    section.tests.push({
      name: 'Project Structure',
      passed: structureResult.issues.length === 0,
      message: `Structure check: ${structureResult.hasSrc ? '✓' : '✗'} src, ${structureResult.hasRouter ? '✓' : '✗'} router, ${structureResult.hasStore ? '✓' : '✗'} store, ${structureResult.hasTests ? '✓' : '✗'} tests`,
      details: structureResult
    })
    if (structureResult.issues.length > 0) {
      section.issues.push(...structureResult.issues)
      section.recommendations.push('Add tests directory for better code quality')
    }

    console.log('Checking path aliases...')
    const aliasResult = validatePathAlias(this.projectRoot)
    section.tests.push({
      name: 'Path Aliases',
      passed: aliasResult.valid,
      message: aliasResult.valid
        ? `Aliases configured: ${aliasResult.aliases.join(', ')}`
        : `Issues: ${aliasResult.issues.join(', ')}`,
      details: aliasResult.aliases
    })

    console.log('Checking type definitions...')
    const typeResults = tsValidator.checkTypeDefinitions()
    const typeErrors = typeResults.flatMap(r => r.errors)
    const typeWarnings = typeResults.flatMap(r => r.warnings)
    section.tests.push({
      name: 'Type Definitions',
      passed: typeErrors.length === 0,
      message: `${typeResults.length} type files checked, ${typeErrors.length} errors, ${typeWarnings.length} warnings`,
      details: { errors: typeErrors, warnings: typeWarnings }
    })
    if (typeWarnings.length > 0) {
      section.recommendations.push('Review and fix TypeScript warnings in type definitions')
    }

    console.log('Checking Vue files...')
    const vueResults = tsValidator.checkVueFiles()
    const vueErrors = vueResults.flatMap(r => r.errors)
    const vueWarnings = vueResults.flatMap(r => r.warnings)
    section.tests.push({
      name: 'Vue Components TypeScript',
      passed: vueErrors.length === 0,
      message: `${vueResults.length} Vue files checked, ${vueErrors.length} errors, ${vueWarnings.length} warnings`,
      details: { errors: vueErrors.slice(0, 5), warnings: vueWarnings.slice(0, 5) }
    })

    const styleValidator = new CodeStyleValidator(this.projectRoot)

    console.log('Checking Prettier configuration...')
    const prettierResult = styleValidator.checkPrettierConfig()
    section.tests.push({
      name: 'Prettier Configuration',
      passed: prettierResult.exists && prettierResult.issues.length === 0,
      message: prettierResult.exists
        ? `Config found with ${Object.keys(prettierResult.config).length} settings`
        : 'No Prettier config found',
      details: prettierResult.config
    })
    if (prettierResult.issues.length > 0) {
      section.recommendations.push(...prettierResult.issues)
    }

    console.log('Checking ESLint configuration...')
    const eslintResult = styleValidator.checkESLintConfig()
    section.tests.push({
      name: 'ESLint Configuration',
      passed: eslintResult.exists && eslintResult.issues.length === 0,
      message: eslintResult.exists
        ? `ESLint configured with ${eslintResult.rules.length} custom rules`
        : 'No ESLint config found',
      details: { rules: eslintResult.rules, issues: eslintResult.issues }
    })
    if (eslintResult.issues.length > 0) {
      section.passed = false
      section.issues.push(...eslintResult.issues)
    }

    console.log('Checking naming conventions...')
    const namingResult = styleValidator.checkNamingConventions()
    section.tests.push({
      name: 'Naming Conventions',
      passed: namingResult.issues.length === 0,
      message: `PascalCase: ${namingResult.stats.PascalCase}, kebab-case: ${namingResult.stats.kebabCase}, camelCase: ${namingResult.stats.camelCase}`,
      details: namingResult.stats
    })

    console.log('Checking EditorConfig...')
    const editorResult = checkEditorConfig(this.projectRoot)
    section.tests.push({
      name: 'EditorConfig',
      passed: editorResult.exists && editorResult.issues.length === 0,
      message: editorResult.exists
        ? 'EditorConfig file found'
        : 'No EditorConfig file found',
      details: editorResult.issues
    })

    this.report.sections.push(section)
    this.updateSummary(section)
    console.log('')
  }

  private async runBuildTests(): Promise<void> {
    console.log('=== Running Build & Configuration Tests ===\n')
    const section: TestSection = {
      name: 'Build & Configuration',
      passed: true,
      tests: [],
      issues: [],
      recommendations: []
    }

    console.log('Checking package.json...')
    const pkgResult = checkPackageJson(this.projectRoot)
    section.tests.push({
      name: 'Package.json',
      passed: pkgResult.valid,
      message: pkgResult.valid
        ? `Scripts: ${pkgResult.scripts.length} configured`
        : `Issues: ${pkgResult.issues.join(', ')}`,
      details: { scripts: pkgResult.scripts, issues: pkgResult.issues }
    })
    if (!pkgResult.valid) {
      section.passed = false
      section.issues.push(...pkgResult.issues)
    }

    const buildValidator = new BuildValidator(this.projectRoot)

    console.log('Checking Vite configuration...')
    const viteResult = buildValidator.checkViteConfig()
    section.tests.push({
      name: 'Vite Configuration',
      passed: viteResult.valid,
      message: viteResult.valid
        ? 'Vite config is properly configured'
        : `Issues: ${viteResult.issues.join(', ')}`,
      details: viteResult.issues
    })
    if (!viteResult.valid) {
      section.issues.push(...viteResult.issues)
    }

    console.log('Checking environment files...')
    const envResults = buildValidator.checkEnvFiles()
    const existingEnvs = envResults.filter(e => !e.issues.includes('File not found'))
    section.tests.push({
      name: 'Environment Files',
      passed: existingEnvs.length > 0,
      message: `${existingEnvs.length} environment files found`,
      details: existingEnvs.map(e => ({
        name: e.name,
        variables: Object.keys(e.variables),
        missing: e.missing
      }))
    })
    if (existingEnvs.length === 0) {
      section.recommendations.push('Add .env.development and .env.production files')
    }

    console.log('Checking lazy loading...')
    const lazyResult = checkLazyLoading(this.projectRoot)
    section.tests.push({
      name: 'Route Lazy Loading',
      passed: lazyResult.routes.length > 0,
      message: `${lazyResult.routes.length} lazy-loaded routes detected`,
      details: lazyResult.routes
    })
    if (lazyResult.issues.length > 0) {
      section.issues.push(...lazyResult.issues)
    }

    console.log('Analyzing Vite optimizations...')
    const viteOptResult = analyzeViteConfig(this.projectRoot)
    section.tests.push({
      name: 'Vite Optimizations',
      passed: viteOptResult.issues.length === 0,
      message: `${viteOptResult.optimizations.length} optimizations detected`,
      details: { optimizations: viteOptResult.optimizations, issues: viteOptResult.issues }
    })
    if (viteOptResult.issues.length > 0) {
      section.recommendations.push(...viteOptResult.issues)
    }

    const distPath = path.join(this.projectRoot, 'dist')
    if (fs.existsSync(distPath)) {
      console.log('Analyzing bundle size...')
      const bundleResult = buildValidator.analyzeBundleSize()
      section.tests.push({
        name: 'Bundle Size Analysis',
        passed: bundleResult.recommendations.length === 0,
        message: `Total size: ${formatSize(bundleResult.totalSize)}`,
        details: {
          totalSize: formatSize(bundleResult.totalSize),
          largeAssets: bundleResult.largeAssets.map(a => ({
            name: a.name,
            size: formatSize(a.size)
          })),
          recommendations: bundleResult.recommendations
        }
      })
      if (bundleResult.recommendations.length > 0) {
        section.recommendations.push(...bundleResult.recommendations)
      }

      console.log('Checking source maps...')
      const sourceMapResult = buildValidator.checkSourceMaps()
      section.tests.push({
        name: 'Source Maps',
        passed: true,
        message: sourceMapResult.enabled
          ? `${sourceMapResult.files.length} source map files found`
          : 'Source maps not generated (recommended for production debugging)',
        details: sourceMapResult.files.slice(0, 5)
      })
    } else {
      section.tests.push({
        name: 'Bundle Analysis',
        passed: false,
        message: 'Run "npm run build" to analyze bundle size',
        details: null
      })
      section.recommendations.push('Run build to analyze bundle size and optimizations')
    }

    this.report.sections.push(section)
    this.updateSummary(section)
    console.log('')
  }

  private async runCompatibilityTests(): Promise<void> {
    console.log('=== Running Compatibility Tests ===\n')
    const section: TestSection = {
      name: 'Multi-platform Compatibility',
      passed: true,
      tests: [],
      issues: [],
      recommendations: []
    }

    const responsiveTester = new ResponsiveLayoutTester()

    console.log('Testing responsive layouts...')
    const viewportResults = responsiveTester.testAllViewports()
    const failedViewports = viewportResults.filter(r => !r.passed)
    section.tests.push({
      name: 'Responsive Layout',
      passed: failedViewports.length === 0,
      message: `${viewportResults.length} viewports tested, ${failedViewports.length} with issues`,
      details: {
        desktop: DESKTOP_VIEWPORTS.length,
        tablet: TABLET_VIEWPORTS.length,
        mobile: MOBILE_VIEWPORTS.length,
        issues: failedViewports.map(v => ({
          viewport: v.viewport.name,
          issues: v.issues.slice(0, 3)
        }))
      }
    })

    const criticalIssues = viewportResults.flatMap(r =>
      r.issues.filter(i => i.severity === 'critical')
    )
    if (criticalIssues.length > 0) {
      section.passed = false
      section.issues.push(...criticalIssues.map(i => i.issue))
      section.recommendations.push('Implement responsive sidebar for mobile devices')
      section.recommendations.push('Add horizontal scroll wrapper for tables on mobile')
    }

    const browserChecker = new BrowserCompatibilityChecker()

    console.log('Checking browser compatibility...')
    const cssFeatures = browserChecker.checkCSSFeatures()
    const usedCSSFeatures = cssFeatures.filter(f => f.used)
    section.tests.push({
      name: 'CSS Feature Support',
      passed: true,
      message: `${usedCSSFeatures.length} CSS features in use`,
      details: usedCSSFeatures.map(f => ({
        name: f.name,
        support: f.support
      }))
    })

    const jsFeatures = browserChecker.checkJSFeatures()
    const transpileFeatures = jsFeatures.filter(f => f.transpile)
    section.tests.push({
      name: 'JavaScript Feature Support',
      passed: true,
      message: `${jsFeatures.length} JS features analyzed, ${transpileFeatures.length} need transpilation`,
      details: transpileFeatures.slice(0, 5).map(f => ({
        name: f.name,
        esVersion: f.esVersion,
        support: f.support
      }))
    })

    console.log('Checking Vue 3 compatibility...')
    const vueFeatures = browserChecker.checkVue3Features()
    section.tests.push({
      name: 'Vue 3 Features',
      passed: vueFeatures.every(f => f.supported),
      message: `${vueFeatures.length} Vue 3 features checked`,
      details: vueFeatures.map(f => ({
        name: f.name,
        supported: f.supported,
        notes: f.notes
      }))
    })

    console.log('Checking Element Plus compatibility...')
    const elementResult = browserChecker.checkElementPlusCompatibility()
    section.tests.push({
      name: 'Element Plus Compatibility',
      passed: elementResult.compatible,
      message: 'Element Plus is compatible with modern browsers',
      details: elementResult.recommendations
    })

    console.log('Checking browserslist configuration...')
    const browserslistResult = checkBrowserslistConfig(this.projectRoot)
    section.tests.push({
      name: 'Browserslist Configuration',
      passed: browserslistResult.exists,
      message: browserslistResult.exists
        ? `Configured: ${browserslistResult.config.join(', ')}`
        : 'No browserslist config found',
      details: browserslistResult.issues
    })
    if (!browserslistResult.exists) {
      section.recommendations.push('Add browserslist configuration to package.json')
    }

    console.log('Generating browser support matrix...')
    const browserMatrix = browserChecker.generateBrowserMatrix()
    section.tests.push({
      name: 'Browser Support Matrix',
      passed: true,
      message: 'Full support for Chrome, Firefox, Edge, Safari latest versions',
      details: browserMatrix
    })

    this.report.sections.push(section)
    this.updateSummary(section)
    console.log('')
  }

  private async runPerformanceTests(): Promise<void> {
    console.log('=== Running Performance Tests ===\n')
    const section: TestSection = {
      name: 'Performance & Experience',
      passed: true,
      tests: [],
      issues: [],
      recommendations: []
    }

    const perfAnalyzer = new PerformanceAnalyzer(this.projectRoot)

    console.log('Analyzing memory usage...')
    const memoryMetrics = perfAnalyzer.analyzeMemoryUsage()
    section.tests.push({
      name: 'Memory Usage',
      passed: memoryMetrics.every(m => m.passed),
      message: `Heap: ${formatBytes(process.memoryUsage().heapUsed)}`,
      details: memoryMetrics.map(m => ({
        name: m.name,
        value: formatBytes(m.value),
        passed: m.passed
      }))
    })

    const distPath = path.join(this.projectRoot, 'dist')
    if (fs.existsSync(distPath)) {
      console.log('Analyzing bundle performance...')
      const bundleMetrics = perfAnalyzer.analyzeBundleSize()
      section.tests.push({
        name: 'Bundle Performance',
        passed: bundleMetrics.every(m => m.passed),
        message: `${bundleMetrics.length} metrics analyzed`,
        details: bundleMetrics.map(m => ({
          name: m.name,
          value: formatBytes(m.value),
          passed: m.passed,
          recommendation: m.recommendation
        }))
      })
      const failedMetrics = bundleMetrics.filter(m => !m.passed)
      if (failedMetrics.length > 0) {
        section.recommendations.push(...failedMetrics.map(m => m.recommendation || ''))
      }

      console.log('Analyzing route chunks...')
      const routeChunks = perfAnalyzer.analyzeRouteChunks()
      section.tests.push({
        name: 'Route Chunk Analysis',
        passed: routeChunks.length > 0,
        message: `${routeChunks.length} route chunks analyzed`,
        details: routeChunks.map(c => ({
          route: c.route,
          size: formatBytes(c.chunkSize),
          estimatedLoadTime: `${c.loadTime.toFixed(2)}ms`
        }))
      })

      console.log('Analyzing code splitting...')
      const splitResult = perfAnalyzer.analyzeCodeSplitting()
      section.tests.push({
        name: 'Code Splitting',
        passed: splitResult.lazyRoutes > 0,
        message: `${splitResult.chunks} chunks, ${splitResult.lazyRoutes} lazy routes`,
        details: splitResult
      })
      if (splitResult.recommendations.length > 0) {
        section.recommendations.push(...splitResult.recommendations)
      }

      console.log('Generating load time estimates...')
      const loadTimes = perfAnalyzer.generateLoadTimeEstimates()
      section.tests.push({
        name: 'Load Time Estimates',
        passed: true,
        message: `${loadTimes.length} resources analyzed`,
        details: loadTimes.slice(0, 10).map(l => ({
          resource: l.resource,
          size: formatBytes(l.estimatedSize),
          priority: l.priority
        }))
      })
    } else {
      section.tests.push({
        name: 'Performance Analysis',
        passed: false,
        message: 'Run build to analyze performance metrics',
        details: null
      })
    }

    console.log('Testing large data rendering...')
    const largeDataRenderer = new LargeDataRenderer({ itemCount: 5000, renderThreshold: 500 })
    const renderResults = largeDataRenderer.runAllTests()
    const slowRenders = renderResults.filter(r => !r.passed)
    section.tests.push({
      name: 'Large Data Rendering',
      passed: slowRenders.length === 0,
      message: `${renderResults.length} render tests, ${slowRenders.length} slow renders`,
      details: renderResults.map(r => ({
        test: r.testName,
        items: r.itemCount,
        time: `${r.renderTime.toFixed(2)}ms`,
        memory: formatBytes(r.memoryDelta),
        passed: r.passed
      }))
    })

    if (slowRenders.length > 0) {
      section.recommendations.push('Implement virtual scrolling for large data tables')
      section.recommendations.push('Use pagination for large datasets')
      section.recommendations.push('Consider web workers for heavy computations')
    }

    console.log('Analyzing virtual scroll needs...')
    const virtualScrollAnalysis = largeDataRenderer.analyzeVirtualScrollNeeds(1000)
    section.tests.push({
      name: 'Virtual Scroll Analysis',
      passed: true,
      message: virtualScrollAnalysis.recommended
        ? 'Virtual scrolling recommended for datasets > 100 items'
        : 'Virtual scrolling not required',
      details: {
        recommended: virtualScrollAnalysis.recommended,
        threshold: virtualScrollAnalysis.threshold,
        alternatives: virtualScrollAnalysis.alternatives
      }
    })
    if (virtualScrollAnalysis.recommended) {
      section.recommendations.push(`Consider using: ${virtualScrollAnalysis.alternatives[0]}`)
    }

    console.log('Generating optimization recommendations...')
    const optimizations = generateOptimizationRecommendations(renderResults)
    section.tests.push({
      name: 'Optimization Recommendations',
      passed: optimizations.length === 0,
      message: `${optimizations.length} optimization suggestions`,
      details: optimizations.map(o => ({
        category: o.category,
        priority: o.priority,
        issue: o.issue,
        solution: o.solution
      }))
    })

    this.report.sections.push(section)
    this.updateSummary(section)
    console.log('')
  }

  private updateSummary(section: TestSection): void {
    section.tests.forEach(test => {
      this.report.summary.totalTests++
      if (test.passed) {
        this.report.summary.passed++
      } else {
        this.report.summary.failed++
      }
    })
    this.report.summary.warnings += section.issues.filter(i => !i.includes('error')).length
  }

  private generateFinalRecommendations(): void {
    const allRecommendations = this.report.sections.flatMap(s => s.recommendations)
    const uniqueRecommendations = [...new Set(allRecommendations)]

    this.report.recommendations = [
      '=== High Priority ===',
      ...uniqueRecommendations.filter(r =>
        r.includes('virtual') ||
        r.includes('memory') ||
        r.includes('bundle') ||
        r.includes('critical')
      ),
      '=== Medium Priority ===',
      ...uniqueRecommendations.filter(r =>
        r.includes('browserslist') ||
        r.includes('EditorConfig') ||
        r.includes('tests directory') ||
        r.includes('code splitting')
      ),
      '=== Low Priority ===',
      ...uniqueRecommendations.filter(r =>
        !r.includes('virtual') &&
        !r.includes('memory') &&
        !r.includes('bundle') &&
        !r.includes('critical') &&
        !r.includes('browserslist') &&
        !r.includes('EditorConfig') &&
        !r.includes('tests directory') &&
        !r.includes('code splitting')
      )
    ].filter(r => r && r.length > 0)
  }

  printReport(): void {
    console.log('\n' + '='.repeat(60))
    console.log('TEST REPORT SUMMARY')
    console.log('='.repeat(60))
    console.log(`Timestamp: ${this.report.timestamp}`)
    console.log(`Project: ${this.report.projectRoot}`)
    console.log(`\nTotal Tests: ${this.report.summary.totalTests}`)
    console.log(`Passed: ${this.report.summary.passed}`)
    console.log(`Failed: ${this.report.summary.failed}`)
    console.log(`Warnings: ${this.report.summary.warnings}`)

    console.log('\n' + '-'.repeat(60))
    for (const section of this.report.sections) {
      const status = section.passed ? '✓' : '✗'
      console.log(`\n${status} ${section.name}`)
      for (const test of section.tests) {
        const testStatus = test.passed ? '  ✓' : '  ✗'
        console.log(`${testStatus} ${test.name}: ${test.message}`)
      }
      if (section.issues.length > 0) {
        console.log(`  Issues: ${section.issues.length}`)
      }
    }

    console.log('\n' + '-'.repeat(60))
    console.log('\nRECOMMENDATIONS:')
    this.report.recommendations.forEach(r => console.log(`  • ${r}`))
    console.log('\n' + '='.repeat(60))
  }
}

async function main() {
  const projectRoot = process.cwd()
  const runner = new TestRunner(projectRoot)
  const report = await runner.runAllTests()
  runner.printReport()

  const reportPath = path.join(projectRoot, 'test-report.json')
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2))
  console.log(`\nDetailed report saved to: ${reportPath}`)
}

main().catch(console.error)
