import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

export interface TypeCheckResult {
  file: string
  errors: TypeCheckError[]
  warnings: TypeCheckWarning[]
  passed: boolean
}

export interface TypeCheckError {
  line: number
  column: number
  message: string
  code: string
}

export interface TypeCheckWarning {
  line: number
  column: number
  message: string
  code: string
}

export interface ProjectStructure {
  hasSrc: boolean
  hasApi: boolean
  hasComponents: boolean
  hasLayouts: boolean
  hasRouter: boolean
  hasStore: boolean
  hasStyles: boolean
  hasTypes: boolean
  hasUtils: boolean
  hasViews: boolean
  hasTests: boolean
  issues: string[]
}

export class TypeScriptValidator {
  private projectRoot: string

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot
  }

  checkTsConfig(): { valid: boolean; issues: string[] } {
    const issues: string[] = []
    const tsconfigPath = path.join(this.projectRoot, 'tsconfig.json')
    const tsconfigAppPath = path.join(this.projectRoot, 'tsconfig.app.json')

    if (!fs.existsSync(tsconfigPath)) {
      issues.push('Missing tsconfig.json')
      return { valid: false, issues }
    }

    if (!fs.existsSync(tsconfigAppPath)) {
      issues.push('Missing tsconfig.app.json')
    }

    try {
      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'))
      const tsconfigApp = fs.existsSync(tsconfigAppPath)
        ? JSON.parse(fs.readFileSync(tsconfigAppPath, 'utf-8'))
        : null

      if (!tsconfig.references && !tsconfigApp) {
        issues.push('No project references or compiler options found')
      }

      if (tsconfigApp && !tsconfigApp.compilerOptions?.baseUrl) {
        issues.push('Missing baseUrl in tsconfig.app.json')
      }

      if (tsconfigApp && !tsconfigApp.compilerOptions?.paths?.['@/*']) {
        issues.push('Missing path alias @/* in tsconfig.app.json')
      }
    } catch (e) {
      issues.push(`Invalid JSON in tsconfig: ${e instanceof Error ? e.message : 'Unknown error'}`)
    }

    return { valid: issues.length === 0, issues }
  }

  checkTypeDefinitions(): TypeCheckResult[] {
    const results: TypeCheckResult[] = []
    const typesDir = path.join(this.projectRoot, 'src/types')

    if (!fs.existsSync(typesDir)) {
      results.push({
        file: 'src/types',
        errors: [{ line: 0, column: 0, message: 'Types directory not found', code: 'NO_TYPES' }],
        warnings: [],
        passed: false
      })
      return results
    }

    const typeFiles = this.getTypeFiles(typesDir)
    for (const file of typeFiles) {
      const result = this.analyzeTypeFile(file)
      results.push(result)
    }

    return results
  }

  private getTypeFiles(dir: string): string[] {
    const files: string[] = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        files.push(...this.getTypeFiles(fullPath))
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.d.ts')) {
        files.push(fullPath)
      }
    }

    return files
  }

  private analyzeTypeFile(filePath: string): TypeCheckResult {
    const content = fs.readFileSync(filePath, 'utf-8')
    const errors: TypeCheckError[] = []
    const warnings: TypeCheckWarning[] = []
    const lines = content.split('\n')

    lines.forEach((line, index) => {
      if (line.includes(': any')) {
        warnings.push({
          line: index + 1,
          column: line.indexOf(': any') + 1,
          message: 'Avoid using "any" type',
          code: 'NO_ANY'
        })
      }

      if (line.includes('// @ts-ignore')) {
        warnings.push({
          line: index + 1,
          column: 1,
          message: '@ts-ignore suppresses type checking',
          code: 'TS_IGNORE'
        })
      }

      if (line.includes('// @ts-nocheck')) {
        errors.push({
          line: index + 1,
          column: 1,
          message: '@ts-nocheck disables all type checking',
          code: 'TS_NOCHECK'
        })
      }
    })

    const hasExports =
      content.includes('export interface') ||
      content.includes('export type') ||
      content.includes('export enum')

    if (!hasExports) {
      warnings.push({
        line: 1,
        column: 1,
        message: 'File has no type exports',
        code: 'NO_EXPORTS'
      })
    }

    return {
      file: path.relative(this.projectRoot, filePath),
      errors,
      warnings,
      passed: errors.length === 0
    }
  }

  runTypeCheck(): { success: boolean; output: string; errors: string[] } {
    try {
      const output = execSync('npx vue-tsc --noEmit', {
        cwd: this.projectRoot,
        encoding: 'utf-8',
        timeout: 120000
      })
      return { success: true, output, errors: [] }
    } catch (error: any) {
      const output = error.stdout || error.stderr || error.message
      const errors = this.parseTypeErrors(output)
      return { success: false, output, errors }
    }
  }

  private parseTypeErrors(output: string): string[] {
    const errors: string[] = []
    const lines = output.split('\n')

    for (const line of lines) {
      if (line.includes('error TS')) {
        errors.push(line.trim())
      }
    }

    return errors
  }

  checkProjectStructure(): ProjectStructure {
    const srcPath = path.join(this.projectRoot, 'src')
    const issues: string[] = []

    const structure: ProjectStructure = {
      hasSrc: fs.existsSync(srcPath),
      hasApi: fs.existsSync(path.join(srcPath, 'api')),
      hasComponents: fs.existsSync(path.join(srcPath, 'components')),
      hasLayouts: fs.existsSync(path.join(srcPath, 'layouts')),
      hasRouter: fs.existsSync(path.join(srcPath, 'router')),
      hasStore: fs.existsSync(path.join(srcPath, 'store')),
      hasStyles: fs.existsSync(path.join(srcPath, 'styles')),
      hasTypes: fs.existsSync(path.join(srcPath, 'types')),
      hasUtils: fs.existsSync(path.join(srcPath, 'utils')),
      hasViews: fs.existsSync(path.join(srcPath, 'views')),
      hasTests: fs.existsSync(path.join(this.projectRoot, 'tests')),
      issues
    }

    if (!structure.hasComponents) {
      issues.push('Missing components directory - consider creating reusable components')
    }

    if (!structure.hasTests) {
      issues.push('Missing tests directory - project lacks test coverage')
    }

    const envFiles = ['.env', '.env.development', '.env.production']
    const hasEnvFiles = envFiles.some(f => fs.existsSync(path.join(this.projectRoot, f)))
    if (!hasEnvFiles) {
      issues.push('Missing environment files')
    }

    return structure
  }

  checkVueFiles(): TypeCheckResult[] {
    const results: TypeCheckResult[] = []
    const srcPath = path.join(this.projectRoot, 'src')

    const vueFiles = this.findVueFiles(srcPath)

    for (const file of vueFiles) {
      const result = this.analyzeVueFile(file)
      results.push(result)
    }

    return results
  }

  private findVueFiles(dir: string): string[] {
    const files: string[] = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        files.push(...this.findVueFiles(fullPath))
      } else if (entry.name.endsWith('.vue')) {
        files.push(fullPath)
      }
    }

    return files
  }

  private analyzeVueFile(filePath: string): TypeCheckResult {
    const content = fs.readFileSync(filePath, 'utf-8')
    const errors: TypeCheckError[] = []
    const warnings: TypeCheckWarning[] = []
    const lines = content.split('\n')

    const hasScriptSetup = content.includes('<script setup')
    const hasTypeScript = content.includes('lang="ts"') || content.includes("lang='ts'")

    if (!hasTypeScript && hasScriptSetup) {
      warnings.push({
        line: 1,
        column: 1,
        message: 'Vue file uses JavaScript instead of TypeScript',
        code: 'NO_TS'
      })
    }

    lines.forEach((line, index) => {
      if (line.includes(': any')) {
        warnings.push({
          line: index + 1,
          column: line.indexOf(': any') + 1,
          message: 'Avoid using "any" type in Vue component',
          code: 'NO_ANY'
        })
      }

      if (line.includes('defineProps') && !line.includes('<') && !hasTypeScript) {
        warnings.push({
          line: index + 1,
          column: 1,
          message: 'defineProps without type definition',
          code: 'UNTYPED_PROPS'
        })
      }
    })

    return {
      file: path.relative(this.projectRoot, filePath),
      errors,
      warnings,
      passed: errors.length === 0
    }
  }
}

export function validatePathAlias(projectRoot: string): { valid: boolean; aliases: string[]; issues: string[] } {
  const issues: string[] = []
  const aliases: string[] = []

  const viteConfigPath = path.join(projectRoot, 'vite.config.ts')
  if (!fs.existsSync(viteConfigPath)) {
    issues.push('vite.config.ts not found')
    return { valid: false, aliases, issues }
  }

  const viteConfig = fs.readFileSync(viteConfigPath, 'utf-8')

  const aliasMatch = viteConfig.match(/alias:\s*\{([^}]+)\}/)
  if (aliasMatch) {
    const aliasContent = aliasMatch[1]
    const aliasPairs = aliasContent.match(/['"]@['"]\s*:/g)
    if (aliasPairs) {
      aliases.push('@ -> src')
    }
  }

  const tsconfigAppPath = path.join(projectRoot, 'tsconfig.app.json')
  if (fs.existsSync(tsconfigAppPath)) {
    try {
      let content = fs.readFileSync(tsconfigAppPath, 'utf-8')
      content = content.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
      const tsconfig = JSON.parse(content)
      if (tsconfig.compilerOptions?.paths) {
        Object.keys(tsconfig.compilerOptions.paths).forEach(alias => {
          aliases.push(`${alias} -> ${tsconfig.compilerOptions.paths[alias].join(', ')}`)
        })
      }
    } catch (e) {
      issues.push('Failed to parse tsconfig.app.json')
    }
  }

  return { valid: issues.length === 0, aliases, issues }
}
