/**
 * 异常处理与权限安全测试入口
 * 专项测试：异常处理能力与权限安全体系
 */

import { testLogger } from './utils/test-logger'

export { testLogger }

export interface TestSummary {
  totalTests: number
  passed: number
  failed: number
  warnings: number
  criticalRisks: number
  highRisks: number
  mediumRisks: number
  lowRisks: number
}

export const runAllTests = async (): Promise<TestSummary> => {
  testLogger.clear()

  console.log('========================================')
  console.log('  异常处理与权限安全专项测试')
  console.log('========================================')
  console.log('')

  const modules = [
    { name: '接口/数据异常测试', file: './api-exception.test.ts' },
    { name: '状态异常容错测试', file: './state-exception.test.ts' },
    { name: '权限安全测试', file: './permission-security.test.ts' }
  ]

  for (const module of modules) {
    console.log(`\n【${module.name}】`)
    console.log('-'.repeat(40))
    try {
      await import(module.file)
      console.log('✓ 测试模块加载成功')
    } catch (error) {
      console.error('✗ 测试模块加载失败:', error)
    }
  }

  console.log('\n')
  console.log('========================================')
  console.log('  测试执行完成')
  console.log('========================================')

  return testLogger.getSummary()
}

export const generateReport = (): string => {
  const summary = testLogger.getSummary()
  const risks = testLogger.getRisks()

  let report = `# 异常处理与权限安全测试报告\n\n`
  report += `生成时间: ${new Date().toLocaleString()}\n\n`

  report += `## 测试概览\n\n`
  report += `- 总测试数: ${summary.totalTests}\n`
  report += `- 通过: ${summary.passed}\n`
  report += `- 失败: ${summary.failed}\n`
  report += `- 警告: ${summary.warnings}\n\n`

  report += `## 安全风险统计\n\n`
  report += `- 严重: ${summary.criticalRisks}\n`
  report += `- 高: ${summary.highRisks}\n`
  report += `- 中: ${summary.mediumRisks}\n`
  report += `- 低: ${summary.lowRisks}\n\n`

  if (risks.length > 0) {
    report += `## 发现的风险\n\n`
    risks.forEach((risk, index) => {
      report += `### ${index + 1}. [${risk.level.toUpperCase()}] ${risk.category}\n\n`
      report += `- 描述: ${risk.description}\n`
      report += `- 影响: ${risk.impact}\n`
      if (risk.recommendation) {
        report += `- 建议: ${risk.recommendation}\n`
      }
      report += `\n`
    })
  }

  return report
}

if (import.meta.main) {
  runAllTests().then(summary => {
    console.log('\n测试摘要:', summary)
  })
}
