import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

export interface BuildResult {
  success: boolean
  buildTime: number
  outputDir: string
  assets: AssetInfo[]
  chunks: ChunkInfo[]
  warnings: string[]
  errors: string[]
}

export interface AssetInfo {
  name: string
  size: number
  type: 'js' | 'css' | 'image' | 'font' | 'other'
  gzipSize?: number
}

export interface ChunkInfo {
  name: string
  size: number
  modules: string[]
  isEntry: boolean
  isDynamic: boolean
}

export interface EnvConfig {
  name: string
  variables: Record<string, string>
  missing: string[]
  issues: string[]
}

export class BuildValidator {
  private projectRoot: string

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot
  }

  runBuild(): BuildResult {
    const startTime = Date.now()
    const warnings: string[] = []
    const errors: string[] = []

    try {
      execSync('npm run build', {
        cwd: this.projectRoot,
        encoding: 'utf-8',
        timeout: 300000,
        stdio: 'pipe'
      })
    } catch (error: any) {
      const output = error.stdout || error.stderr || ''
      if (output.includes('error')) {
        errors.push(output)
      }
      if (output.includes('warning')) {
        warnings.push(output)
      }
    }

    const buildTime = Date.now() - startTime
    const outputDir = path.join(this.projectRoot, 'dist')

    if (!fs.existsSync(outputDir)) {
      return {
        success: false,
        buildTime,
        outputDir,
        assets: [],
        chunks: [],
        warnings,
        errors: ['Build output directory not found']
      }
    }

    const assets = this.analyzeAssets(outputDir)
    const chunks = this.analyzeChunks(outputDir)

    return {
      success: errors.length === 0,
      buildTime,
      outputDir,
      assets,
      chunks,
      warnings,
      errors
    }
  }

  private analyzeAssets(dir: string): AssetInfo[] {
    const assets: AssetInfo[] = []

    const scanDir = (currentDir: string) => {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true })

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name)
        if (entry.isDirectory()) {
          scanDir(fullPath)
        } else {
          const stat = fs.statSync(fullPath)
          const ext = path.extname(entry.name)

          let type: AssetInfo['type'] = 'other'
          if (ext === '.js' || ext === '.mjs') type = 'js'
          else if (ext === '.css') type = 'css'
          else if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'].includes(ext)) type = 'image'
          else if (['.woff', '.woff2', '.ttf', '.eot'].includes(ext)) type = 'font'

          assets.push({
            name: path.relative(dir, fullPath),
            size: stat.size,
            type
          })
        }
      }
    }

    scanDir(dir)
    return assets
  }

  private analyzeChunks(dir: string): ChunkInfo[] {
    const chunks: ChunkInfo[] = []
    const jsFiles = this.findJsFiles(dir)

    for (const file of jsFiles) {
      const stat = fs.statSync(file)
      const fileName = path.basename(file)

      chunks.push({
        name: fileName,
        size: stat.size,
        modules: [],
        isEntry: fileName.includes('index') || fileName.includes('main'),
        isDynamic: fileName.includes('-') && !fileName.includes('index')
      })
    }

    return chunks
  }

  private findJsFiles(dir: string): string[] {
    const files: string[] = []
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        files.push(...this.findJsFiles(fullPath))
      } else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
        files.push(fullPath)
      }
    }

    return files
  }

  checkEnvFiles(): EnvConfig[] {
    const configs: EnvConfig[] = []
    const envFiles = ['.env', '.env.development', '.env.production', '.env.staging']

    const requiredVars = ['VITE_API_URL', 'VITE_API_PREFIX']

    for (const file of envFiles) {
      const filePath = path.join(this.projectRoot, file)
      const config: EnvConfig = {
        name: file,
        variables: {},
        missing: [],
        issues: []
      }

      if (!fs.existsSync(filePath)) {
        config.issues.push('File not found')
        configs.push(config)
        continue
      }

      const content = fs.readFileSync(filePath, 'utf-8')
      const lines = content.split('\n')

      for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed && !trimmed.startsWith('#')) {
          const [key, ...valueParts] = trimmed.split('=')
          if (key && valueParts.length > 0) {
            config.variables[key] = valueParts.join('=')
          }
        }
      }

      for (const varName of requiredVars) {
        if (!config.variables[varName]) {
          config.missing.push(varName)
        }
      }

      configs.push(config)
    }

    return configs
  }

  checkViteConfig(): { valid: boolean; config: any; issues: string[] } {
    const issues: string[] = []
    const viteConfigPath = path.join(this.projectRoot, 'vite.config.ts')

    if (!fs.existsSync(viteConfigPath)) {
      issues.push('vite.config.ts not found')
      return { valid: false, config: null, issues }
    }

    const content = fs.readFileSync(viteConfigPath, 'utf-8')

    if (!content.includes('defineConfig')) {
      issues.push('Vite config should use defineConfig for type safety')
    }

    if (!content.includes("alias: {")) {
      issues.push('Missing path alias configuration')
    }

    if (!content.includes('plugins:')) {
      issues.push('No plugins configured')
    }

    const hasVuePlugin = content.includes('@vitejs/plugin-vue')
    if (!hasVuePlugin) {
      issues.push('Vue plugin not found in Vite config')
    }

    return { valid: issues.length === 0, config: content, issues }
  }

  analyzeBundleSize(): { totalSize: number; recommendations: string[]; largeAssets: AssetInfo[] } {
    const distPath = path.join(this.projectRoot, 'dist')
    const recommendations: string[] = []
    const largeAssets: AssetInfo[] = []

    if (!fs.existsSync(distPath)) {
      return { totalSize: 0, recommendations: ['Run build first'], largeAssets }
    }

    const assets = this.analyzeAssets(distPath)
    const totalSize = assets.reduce((sum, a) => sum + a.size, 0)

    const jsAssets = assets.filter(a => a.type === 'js')
    const cssAssets = assets.filter(a => a.type === 'css')

    for (const asset of jsAssets) {
      if (asset.size > 500 * 1024) {
        largeAssets.push(asset)
        recommendations.push(`Large JS bundle "${asset.name}" (${formatSize(asset.size)}) - consider code splitting`)
      }
    }

    for (const asset of cssAssets) {
      if (asset.size > 100 * 1024) {
        largeAssets.push(asset)
        recommendations.push(`Large CSS file "${asset.name}" (${formatSize(asset.size)}) - consider purging unused styles`)
      }
    }

    if (totalSize > 5 * 1024 * 1024) {
      recommendations.push(`Total bundle size (${formatSize(totalSize)}) exceeds 5MB - optimize assets`)
    }

    return { totalSize, recommendations, largeAssets }
  }

  checkSourceMaps(): { enabled: boolean; files: string[]; issues: string[] } {
    const issues: string[] = []
    const files: string[] = []
    const distPath = path.join(this.projectRoot, 'dist')

    if (!fs.existsSync(distPath)) {
      return { enabled: false, files: [], issues: ['Build output not found'] }
    }

    const findMapFiles = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          findMapFiles(fullPath)
        } else if (entry.name.endsWith('.map')) {
          files.push(path.relative(distPath, fullPath))
        }
      }
    }

    findMapFiles(distPath)

    return {
      enabled: files.length > 0,
      files,
      issues
    }
  }
}

export function formatSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function checkPackageJson(projectRoot: string): { valid: boolean; issues: string[]; scripts: string[] } {
  const issues: string[] = []
  const scripts: string[] = []

  const packagePath = path.join(projectRoot, 'package.json')
  if (!fs.existsSync(packagePath)) {
    issues.push('package.json not found')
    return { valid: false, issues, scripts }
  }

  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf-8'))

  const requiredScripts = ['dev', 'build', 'preview']
  for (const script of requiredScripts) {
    if (!pkg.scripts?.[script]) {
      issues.push(`Missing "${script}" script in package.json`)
    } else {
      scripts.push(`${script}: ${pkg.scripts[script]}`)
    }
  }

  if (!pkg.dependencies?.vue) {
    issues.push('Vue not found in dependencies')
  }

  if (!pkg.devDependencies?.typescript) {
    issues.push('TypeScript not found in devDependencies')
  }

  if (!pkg.devDependencies?.vite) {
    issues.push('Vite not found in devDependencies')
  }

  return { valid: issues.length === 0, issues, scripts }
}
