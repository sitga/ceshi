import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

export interface CodeStyleIssue {
  file: string
  line?: number
  message: string
  severity: 'error' | 'warning'
  rule?: string
}

export interface FormatCheckResult {
  file: string
  formatted: boolean
  issues: CodeStyleIssue[]
}

export interface ESLintResult {
  totalFiles: number
  errorCount: number
  warningCount: number
  files: Array<{
    filePath: string
    errorCount: number
    warningCount: number
    messages: Array<{
      line: number
      column: number
      message: string
      ruleId: string
      severity: number
    }>
  }>
}

export class CodeStyleValidator {
  private projectRoot: string

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot
  }

  checkPrettierConfig(): { exists: boolean; config: Record<string, any>; issues: string[] } {
    const issues: string[] = []
    const prettierPath = path.join(this.projectRoot, '.prettierrc')
    const prettierJsonPath = path.join(this.projectRoot, '.prettierrc.json')
    const prettierJsPath = path.join(this.projectRoot, 'prettier.config.js')

    let configPath = ''
    if (fs.existsSync(prettierPath)) {
      configPath = prettierPath
    } else if (fs.existsSync(prettierJsonPath)) {
      configPath = prettierJsonPath
    } else if (fs.existsSync(prettierJsPath)) {
      configPath = prettierJsPath
    }

    if (!configPath) {
      issues.push('No Prettier configuration file found')
      return { exists: false, config: {}, issues }
    }

    try {
      const content = fs.readFileSync(configPath, 'utf-8')
      const config = JSON.parse(content)

      const recommendedConfig = {
        semi: 'Recommend consistent semicolon usage',
        singleQuote: 'Recommend single quotes for consistency',
        tabWidth: 'Recommend consistent indentation',
        trailingComma: 'Recommend trailing commas for cleaner diffs',
        printWidth: 'Recommend line width limit'
      }

      for (const [key, msg] of Object.entries(recommendedConfig)) {
        if (config[key] === undefined) {
          issues.push(`Missing "${key}" setting - ${msg}`)
        }
      }

      return { exists: true, config, issues }
    } catch (e) {
      issues.push(`Invalid Prettier config: ${e instanceof Error ? e.message : 'Unknown error'}`)
      return { exists: true, config: {}, issues }
    }
  }

  checkESLintConfig(): { exists: boolean; issues: string[]; rules: string[] } {
    const issues: string[] = []
    const rules: string[] = []

    const eslintConfigPath = path.join(this.projectRoot, 'eslint.config.js')
    const eslintJsonPath = path.join(this.projectRoot, '.eslintrc.json')
    const eslintJsPath = path.join(this.projectRoot, '.eslintrc.js')

    let configPath = ''
    if (fs.existsSync(eslintConfigPath)) {
      configPath = eslintConfigPath
    } else if (fs.existsSync(eslintJsonPath)) {
      configPath = eslintJsonPath
    } else if (fs.existsSync(eslintJsPath)) {
      configPath = eslintJsPath
    }

    if (!configPath) {
      issues.push('No ESLint configuration file found')
      return { exists: false, issues, rules }
    }

    const content = fs.readFileSync(configPath, 'utf-8')

    const hasVuePlugin = content.includes('eslint-plugin-vue') || content.includes('pluginVue')
    const hasTsPlugin = content.includes('@typescript-eslint') || content.includes('tsParser')
    const hasPrettier = content.includes('prettier') || content.includes('eslint-config-prettier')

    if (!hasVuePlugin) {
      issues.push('Missing Vue ESLint plugin')
    }
    if (!hasTsPlugin) {
      issues.push('Missing TypeScript ESLint plugin')
    }
    if (!hasPrettier) {
      issues.push('Missing Prettier integration with ESLint')
    }

    const rulesMatch = content.match(/rules:\s*\{([^}]+)\}/s)
    if (rulesMatch) {
      const ruleNames = rulesMatch[1].match(/['"]([\w-]+\/[\w-]+)['"]|['"]([\w-]+)['"]/g)
      if (ruleNames) {
        rules.push(...ruleNames.map(r => r.replace(/['"]/g, '')))
      }
    }

    return { exists: true, issues, rules }
  }

  runESLint(): ESLintResult {
    try {
      const output = execSync('npx eslint . --ext .vue,.js,.ts,.jsx,.tsx --format json', {
        cwd: this.projectRoot,
        encoding: 'utf-8',
        timeout: 120000
      })

      return this.parseESLintOutput(output)
    } catch (error: any) {
      const output = error.stdout || '[]'
      return this.parseESLintOutput(output)
    }
  }

  private parseESLintOutput(output: string): ESLintResult {
    try {
      const results = JSON.parse(output)
      let totalFiles = 0
      let errorCount = 0
      let warningCount = 0

      const files = results.map((result: any) => {
        totalFiles++
        errorCount += result.errorCount
        warningCount += result.warningCount

        return {
          filePath: result.filePath,
          errorCount: result.errorCount,
          warningCount: result.warningCount,
          messages: result.messages.map((msg: any) => ({
            line: msg.line,
            column: msg.column,
            message: msg.message,
            ruleId: msg.ruleId || 'unknown',
            severity: msg.severity
          }))
        }
      })

      return { totalFiles, errorCount, warningCount, files }
    } catch {
      return { totalFiles: 0, errorCount: 0, warningCount: 0, files: [] }
    }
  }

  checkFileFormatting(): FormatCheckResult[] {
    const results: FormatCheckResult[] = []
    const srcPath = path.join(this.projectRoot, 'src')

    if (!fs.existsSync(srcPath)) {
      return results
    }

    const files = this.getSourceFiles(srcPath)

    for (const file of files) {
      const result = this.checkSingleFile(file)
      results.push(result)
    }

    return results
  }

  private getSourceFiles(dir: string): string[] {
    const files: string[] = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        files.push(...this.getSourceFiles(fullPath))
      } else if (/\.(ts|vue|js|tsx|jsx)$/.test(entry.name)) {
        files.push(fullPath)
      }
    }

    return files
  }

  private checkSingleFile(filePath: string): FormatCheckResult {
    const issues: CodeStyleIssue[] = []
    const content = fs.readFileSync(filePath, 'utf-8')
    const lines = content.split('\n')

    lines.forEach((line, index) => {
      if (line.length > 100) {
        issues.push({
          file: path.relative(this.projectRoot, filePath),
          line: index + 1,
          message: `Line exceeds 100 characters (${line.length} chars)`,
          severity: 'warning',
          rule: 'max-len'
        })
      }

      if (/\t/.test(line)) {
        issues.push({
          file: path.relative(this.projectRoot, filePath),
          line: index + 1,
          message: 'Tab character found, use spaces instead',
          severity: 'warning',
          rule: 'no-tabs'
        })
      }

      if (/\s+$/.test(line)) {
        issues.push({
          file: path.relative(this.projectRoot, filePath),
          line: index + 1,
          message: 'Trailing whitespace',
          severity: 'warning',
          rule: 'no-trailing-spaces'
        })
      }
    })

    const hasFinalNewline = content.endsWith('\n')
    if (!hasFinalNewline) {
      issues.push({
        file: path.relative(this.projectRoot, filePath),
        message: 'Missing final newline',
        severity: 'warning',
        rule: 'eol-last'
      })
    }

    return {
      file: path.relative(this.projectRoot, filePath),
      formatted: issues.length === 0,
      issues
    }
  }

  checkNamingConventions(): { issues: CodeStyleIssue[]; stats: Record<string, number> } {
    const issues: CodeStyleIssue[] = []
    const stats: Record<string, number> = {
      kebabCase: 0,
      PascalCase: 0,
      camelCase: 0,
      other: 0
    }

    const srcPath = path.join(this.projectRoot, 'src')
    if (!fs.existsSync(srcPath)) return { issues, stats }

    const vueFiles = this.findVueFiles(srcPath)

    for (const file of vueFiles) {
      const fileName = path.basename(file, '.vue')

      if (/^[A-Z][a-z]+(?:[A-Z][a-z]+)*$/.test(fileName)) {
        stats.PascalCase++
      } else if (/^[a-z]+(?:-[a-z]+)*$/.test(fileName)) {
        stats.kebabCase++
      } else if (/^[a-z][a-zA-Z]*$/.test(fileName)) {
        stats.camelCase++
        issues.push({
          file: path.relative(this.projectRoot, file),
          message: `Vue component "${fileName}" should use PascalCase or kebab-case`,
          severity: 'warning',
          rule: 'vue/component-name-in-template-casing'
        })
      } else {
        stats.other++
        issues.push({
          file: path.relative(this.projectRoot, file),
          message: `Vue component "${fileName}" has unconventional naming`,
          severity: 'warning',
          rule: 'naming-convention'
        })
      }
    }

    return { issues, stats }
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
}

export function checkEditorConfig(projectRoot: string): { exists: boolean; config: string; issues: string[] } {
  const issues: string[] = []
  const editorConfigPath = path.join(projectRoot, '.editorconfig')

  if (!fs.existsSync(editorConfigPath)) {
    issues.push('No .editorconfig file found')
    return { exists: false, config: '', issues }
  }

  const config = fs.readFileSync(editorConfigPath, 'utf-8')

  if (!config.includes('indent_style')) {
    issues.push('Missing indent_style setting')
  }
  if (!config.includes('indent_size')) {
    issues.push('Missing indent_size setting')
  }
  if (!config.includes('end_of_line')) {
    issues.push('Missing end_of_line setting')
  }
  if (!config.includes('charset')) {
    issues.push('Missing charset setting')
  }

  return { exists: true, config, issues }
}
