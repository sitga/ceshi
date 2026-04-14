import fs from 'fs'
import path from 'path'

export interface BrowserFeature {
  name: string
  supported: boolean
  browsers: Record<string, boolean>
  polyfillNeeded: boolean
  notes: string
}

export interface CSSFeature {
  name: string
  support: Record<string, string>
  fallback: string
  used: boolean
}

export interface JSFeature {
  name: string
  esVersion: string
  support: Record<string, string>
  transpile: boolean
}

export class BrowserCompatibilityChecker {
  private browserSupport: Map<string, string[]>

  constructor() {
    this.browserSupport = new Map([
      ['chrome', ['90', '91', '92', '93', '94', '95', '96', '97', '98', '99', '100', '101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113', '114', '115', '116', '117', '118', '119', '120', '121', '122', '123', '124', '125', '126', '127', '128', '129', '130']],
      ['firefox', ['88', '89', '90', '91', '92', '93', '94', '95', '96', '97', '98', '99', '100', '101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113', '114', '115', '116', '117', '118', '119', '120', '121', '122', '123', '124', '125', '126', '127', '128', '129', '130']],
      ['edge', ['90', '91', '92', '93', '94', '95', '96', '97', '98', '99', '100', '101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113', '114', '115', '116', '117', '118', '119', '120', '121', '122', '123', '124', '125', '126', '127', '128', '129', '130']],
      ['safari', ['14', '14.1', '15', '15.1', '15.2', '15.3', '15.4', '15.5', '15.6', '16', '16.1', '16.2', '16.3', '16.4', '16.5', '16.6', '17', '17.1', '17.2', '17.3', '17.4', '17.5', '18']]
    ])
  }

  checkCSSFeatures(): CSSFeature[] {
    return [
      {
        name: 'CSS Grid',
        support: { chrome: '57+', firefox: '52+', edge: '16+', safari: '10.1+' },
        fallback: 'Flexbox or float-based layout',
        used: true
      },
      {
        name: 'CSS Flexbox',
        support: { chrome: '29+', firefox: '22+', edge: '12+', safari: '9+' },
        fallback: 'Display table or float',
        used: true
      },
      {
        name: 'CSS Variables (Custom Properties)',
        support: { chrome: '49+', firefox: '31+', edge: '15+', safari: '9.1+' },
        fallback: 'SCSS variables or static values',
        used: true
      },
      {
        name: 'CSS calc()',
        support: { chrome: '26+', firefox: '16+', edge: '12+', safari: '7+' },
        fallback: 'JavaScript calculations',
        used: true
      },
      {
        name: 'CSS :has() selector',
        support: { chrome: '105+', firefox: '121+', edge: '105+', safari: '15.4+' },
        fallback: 'JavaScript-based selection',
        used: false
      },
      {
        name: 'CSS Container Queries',
        support: { chrome: '105+', firefox: '110+', edge: '105+', safari: '16+' },
        fallback: 'Media queries or JavaScript resize observer',
        used: false
      },
      {
        name: 'CSS aspect-ratio',
        support: { chrome: '88+', firefox: '89+', edge: '88+', safari: '15+' },
        fallback: 'Padding-bottom hack',
        used: false
      },
      {
        name: 'CSS gap (Flexbox)',
        support: { chrome: '84+', firefox: '63+', edge: '84+', safari: '14.1+' },
        fallback: 'Margins',
        used: true
      },
      {
        name: 'CSS backdrop-filter',
        support: { chrome: '76+', firefox: '103+', edge: '79+', safari: '9+' },
        fallback: 'Semi-transparent background',
        used: false
      },
      {
        name: 'CSS scroll-snap',
        support: { chrome: '69+', firefox: '68+', edge: '79+', safari: '11+' },
        fallback: 'JavaScript scroll libraries',
        used: false
      }
    ]
  }

  checkJSFeatures(): JSFeature[] {
    return [
      {
        name: 'Optional Chaining (?.)',
        esVersion: 'ES2020',
        support: { chrome: '80+', firefox: '74+', edge: '80+', safari: '13.1+' },
        transpile: true
      },
      {
        name: 'Nullish Coalescing (??)',
        esVersion: 'ES2020',
        support: { chrome: '80+', firefox: '72+', edge: '80+', safari: '13.1+' },
        transpile: true
      },
      {
        name: 'BigInt',
        esVersion: 'ES2020',
        support: { chrome: '67+', firefox: '68+', edge: '79+', safari: '14+' },
        transpile: false
      },
      {
        name: 'Dynamic Import',
        esVersion: 'ES2020',
        support: { chrome: '63+', firefox: '67+', edge: '79+', safari: '11.1+' },
        transpile: false
      },
      {
        name: 'Promise.allSettled',
        esVersion: 'ES2020',
        support: { chrome: '76+', firefox: '71+', edge: '79+', safari: '13+' },
        transpile: true
      },
      {
        name: 'String.matchAll',
        esVersion: 'ES2020',
        support: { chrome: '73+', firefox: '67+', edge: '79+', safari: '13+' },
        transpile: true
      },
      {
        name: 'Object.fromEntries',
        esVersion: 'ES2019',
        support: { chrome: '73+', firefox: '63+', edge: '79+', safari: '12.1+' },
        transpile: true
      },
      {
        name: 'Array.flat/flatMap',
        esVersion: 'ES2019',
        support: { chrome: '69+', firefox: '62+', edge: '79+', safari: '12+' },
        transpile: true
      },
      {
        name: 'Async Iteration',
        esVersion: 'ES2018',
        support: { chrome: '63+', firefox: '57+', edge: '79+', safari: '12+' },
        transpile: true
      },
      {
        name: 'Object Rest/Spread',
        esVersion: 'ES2018',
        support: { chrome: '60+', firefox: '55+', edge: '79+', safari: '11.1+' },
        transpile: true
      }
    ]
  }

  checkVue3Features(): BrowserFeature[] {
    return [
      {
        name: 'Vue 3 Composition API',
        supported: true,
        browsers: { chrome: true, firefox: true, edge: true, safari: true },
        polyfillNeeded: false,
        notes: 'Core Vue 3 feature, fully supported'
      },
      {
        name: 'Teleport Component',
        supported: true,
        browsers: { chrome: true, firefox: true, edge: true, safari: true },
        polyfillNeeded: false,
        notes: 'Requires DOM API support'
      },
      {
        name: 'Suspense Component',
        supported: true,
        browsers: { chrome: true, firefox: true, edge: true, safari: true },
        polyfillNeeded: false,
        notes: 'Async component rendering'
      },
      {
        name: 'Fragment Support',
        supported: true,
        browsers: { chrome: true, firefox: true, edge: true, safari: true },
        polyfillNeeded: false,
        notes: 'Multiple root nodes in components'
      },
      {
        name: 'Script Setup Syntax',
        supported: true,
        browsers: { chrome: true, firefox: true, edge: true, safari: true },
        polyfillNeeded: false,
        notes: 'Compile-time feature'
      }
    ]
  }

  checkElementPlusCompatibility(): { compatible: boolean; issues: string[]; recommendations: string[] } {
    const issues: string[] = []
    const recommendations: string[] = []

    recommendations.push('Element Plus supports all modern browsers (Chrome, Firefox, Edge, Safari)')
    recommendations.push('IE11 is not supported by Element Plus')
    recommendations.push('Use auto-import for better tree-shaking')

    return {
      compatible: true,
      issues,
      recommendations
    }
  }

  generateBrowserMatrix(): Record<string, Record<string, string>> {
    return {
      chrome: {
        'latest': 'Full Support',
        'last 2 versions': 'Full Support',
        'last 5 versions': 'Full Support'
      },
      firefox: {
        'latest': 'Full Support',
        'last 2 versions': 'Full Support',
        'last 5 versions': 'Full Support'
      },
      edge: {
        'latest': 'Full Support',
        'last 2 versions': 'Full Support',
        'last 5 versions': 'Full Support'
      },
      safari: {
        'latest': 'Full Support',
        'last 2 versions': 'Full Support',
        '14+': 'Full Support',
        '13': 'Partial Support (some ES2020 features may need polyfills)'
      }
    }
  }

  checkPolyfills(): { needed: string[]; included: string[]; recommendations: string[] } {
    const needed: string[] = []
    const included: string[] = []
    const recommendations: string[] = []

    recommendations.push('Vite automatically handles most polyfills via @vitejs/plugin-legacy')
    recommendations.push('Consider adding core-js for broader browser support')
    recommendations.push('Use browserslist configuration to target specific browsers')

    return { needed, included, recommendations }
  }

  analyzeBundleForCompatibility(): { issues: string[]; recommendations: string[] } {
    const issues: string[] = []
    const recommendations: string[] = []

    recommendations.push('Add @vitejs/plugin-legacy for older browser support')
    recommendations.push('Configure browserslist in package.json')
    recommendations.push('Test on real devices for accurate compatibility')

    return { issues, recommendations }
  }
}

export function checkBrowserslistConfig(projectRoot: string): { exists: boolean; config: string[]; issues: string[] } {
  const issues: string[] = []

  const packagePath = path.join(projectRoot, 'package.json')
  if (fs.existsSync(packagePath)) {
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf-8'))
    if (pkg.browserslist) {
      return { exists: true, config: pkg.browserslist, issues }
    }
  }

  const browserslistPath = path.join(projectRoot, '.browserslistrc')
  if (fs.existsSync(browserslistPath)) {
    const content = fs.readFileSync(browserslistPath, 'utf-8')
    const config = content.split('\n').filter((line: string) => line.trim() && !line.startsWith('#'))
    return { exists: true, config, issues }
  }

  issues.push('No browserslist configuration found')
  issues.push('Add browserslist to package.json for better browser targeting')

  return { exists: false, config: [], issues }
}
