/**
 * 测试日志记录器
 * 用于记录测试过程中的异常、错误和结果
 */

export interface TestResult {
  name: string
  status: 'pass' | 'fail' | 'warning'
  message: string
  details?: any
  timestamp: number
}

export interface SecurityRisk {
  level: 'critical' | 'high' | 'medium' | 'low'
  type: string
  description: string
  recommendation: string
}

class TestLogger {
  private results: TestResult[] = []
  private risks: SecurityRisk[] = []

  log(name: string, status: TestResult['status'], message: string, details?: any) {
    const result: TestResult = {
      name,
      status,
      message,
      details,
      timestamp: Date.now()
    }
    this.results.push(result)
    console.log(`[${status.toUpperCase()}] ${name}: ${message}`, details || '')
    return result
  }

  addRisk(level: SecurityRisk['level'], type: string, description: string, recommendation: string) {
    const risk: SecurityRisk = { level, type, description, recommendation }
    this.risks.push(risk)
    console.warn(`[${level.toUpperCase()} RISK] ${type}: ${description}`)
    return risk
  }

  getResults() {
    return {
      results: this.results,
      risks: this.risks,
      summary: {
        total: this.results.length,
        passed: this.results.filter(r => r.status === 'pass').length,
        failed: this.results.filter(r => r.status === 'fail').length,
        warnings: this.results.filter(r => r.status === 'warning').length,
        criticalRisks: this.risks.filter(r => r.level === 'critical').length,
        highRisks: this.risks.filter(r => r.level === 'high').length
      }
    }
  }

  clear() {
    this.results = []
    this.risks = []
  }
}

export const testLogger = new TestLogger()
