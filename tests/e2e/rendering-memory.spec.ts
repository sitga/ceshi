import { test, expect } from '@playwright/test'

test.describe('大数据渲染与性能测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('页面首次加载性能指标应该达标', async ({ page }) => {
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      const paint = performance.getEntriesByType('paint')
      
      const fp = paint.find(p => p.name === 'first-paint')?.startTime || 0
      const fcp = paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0
      
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.startTime,
        loadComplete: navigation.loadEventEnd - navigation.startTime,
        domInteractive: navigation.domInteractive - navigation.startTime,
        firstPaint: fp,
        firstContentfulPaint: fcp
      }
    })

    console.log('页面加载性能指标:')
    console.log(`- DOMContentLoaded: ${metrics.domContentLoaded.toFixed(2)}ms`)
    console.log(`- LoadComplete: ${metrics.loadComplete.toFixed(2)}ms`)
    console.log(`- DOMInteractive: ${metrics.domInteractive.toFixed(2)}ms`)
    console.log(`- First Paint: ${metrics.firstPaint.toFixed(2)}ms`)
    console.log(`- First Contentful Paint: ${metrics.fcp.toFixed(2)}ms`)

    expect(metrics.firstPaint, '首次绘制').toBeLessThan(3000)
    expect(metrics.domContentLoaded, 'DOM加载完成').toBeLessThan(5000)
    expect(metrics.loadComplete, '页面加载完成').toBeLessThan(10000)
  })

  test('模拟大数据列表渲染性能测试', async ({ page }) => {
    await page.evaluate(() => {
      const generateData = (count: number) => {
        return Array.from({ length: count }, (_, i) => ({
          id: i + 1,
          name: `用户${i + 1}`,
          email: `user${i + 1}@example.com`,
          role: ['管理员', '编辑', '访客'][i % 3],
          status: Math.random() > 0.5 ? '启用' : '禁用',
          createTime: new Date().toLocaleString()
        }))
      }
      ;(window as any).testData = { generateData }
    })

    const dataSizes = [100, 500, 1000]
    
    for (const size of dataSizes) {
      const renderTime = await page.evaluate((count) => {
        const start = performance.now()
        const data = (window as any).testData.generateData(count)
        const end = performance.now()
        return { count, time: end - start, dataLength: data.length }
      }, size)

      console.log(`生成 ${renderTime.count} 条数据耗时: ${renderTime.time.toFixed(2)}ms`)
      expect(renderTime.dataLength).toBe(size)
    }
  })

  test('内存占用测试 - 路由切换前后内存变化', async ({ page }) => {
    const getMemory = async () => {
      return await page.evaluate(() => {
        return (performance as any).memory || { usedJSHeapSize: 0, totalJSHeapSize: 0 }
      })
    }

    const initialMemory = await getMemory()
    console.log('初始内存使用:', (initialMemory.usedJSHeapSize / 1024 / 1024).toFixed(2), 'MB')

    const routes = ['/', '/dashboard', '/system/user', '/system/role', '/system/menu']
    
    for (let i = 0; i < 3; i++) {
      for (const route of routes) {
        await page.goto(route)
        await page.waitForTimeout(300)
      }
    }

    const finalMemory = await getMemory()
    const memoryUsedMB = (finalMemory.usedJSHeapSize / 1024 / 1024).toFixed(2)
    const memoryGrowth = ((finalMemory.usedJSHeapSize - initialMemory.usedJSHeapSize) / 1024 / 1024).toFixed(2)
    
    console.log(`多次路由切换后内存使用: ${memoryUsedMB} MB, 内存增长: ${memoryGrowth} MB`)

    const memoryThreshold = 50
    const growth = finalMemory.usedJSHeapSize - initialMemory.usedJSHeapSize
    if (growth > memoryThreshold * 1024 * 1024) {
      console.warn('警告: 内存增长超过阈值，可能存在内存泄漏')
    }
  })

  test('路由切换流畅度测试', async ({ page }) => {
    const routes = [
      { path: '/', name: '首页' },
      { path: '/dashboard', name: '仪表盘' },
      { path: '/system/user', name: '用户管理' },
      { path: '/system/role', name: '角色管理' }
    ]

    const switchTimes: number[] = []

    for (let i = 0; i < routes.length; i++) {
      const start = performance.now()
      await page.goto(routes[i].path)
      await page.waitForLoadState('domcontentloaded')
      const end = performance.now()
      
      const duration = end - start
      switchTimes.push(duration)
      console.log(`切换到 ${routes[i].name} 耗时: ${duration.toFixed(2)}ms`)
    }

    const avgTime = switchTimes.reduce((a, b) => a + b, 0) / switchTimes.length
    console.log(`路由平均切换时间: ${avgTime.toFixed(2)}ms`)

    expect(avgTime, '路由平均切换时间').toBeLessThan(2000)
  })

  test('长列表滚动流畅度测试', async ({ page }) => {
    await page.evaluate(() => {
      const container = document.createElement('div')
      container.id = 'test-scroll-container'
      container.style.height = '400px'
      container.style.overflow = 'auto'
      
      const list = document.createElement('div')
      for (let i = 0; i < 1000; i++) {
        const item = document.createElement('div')
        item.style.height = '50px'
        item.style.padding = '10px'
        item.style.borderBottom = '1px solid #eee'
        item.textContent = `列表项 ${i + 1}`
        list.appendChild(item)
      }
      
      container.appendChild(list)
      document.body.appendChild(container)
    })

    const scrollStart = performance.now()
    
    await page.evaluate(() => {
      const container = document.getElementById('test-scroll-container')!
      return new Promise<void>((resolve) => {
        let step = 0
        const doScroll = () => {
          step++
          container.scrollTop = step * 100
          if (step < 50) {
            requestAnimationFrame(doScroll)
          } else {
            resolve()
          }
        }
        doScroll()
      })
    })

    const scrollEnd = performance.now()
    const scrollTime = scrollEnd - scrollStart
    
    console.log(`滚动1000条列表耗时: ${scrollTime.toFixed(2)}ms`)
    
    await page.evaluate(() => {
      document.getElementById('test-scroll-container')?.remove()
    })
  })

  test('FPS与卡顿检测', async ({ page }) => {
    const fpsData = await page.evaluate(() => {
      return new Promise<number[]>((resolve) => {
        const frames: number[] = []
        let lastTime = performance.now()
        let frameCount = 0
        
        const measure = () => {
          const now = performance.now()
          frameCount++
          
          if (now - lastTime >= 1000) {
            frames.push(frameCount)
            frameCount = 0
            lastTime = now
            
            if (frames.length >= 3) {
              resolve(frames)
              return
            }
          }
          
          requestAnimationFrame(measure)
        }
        
        measure()
      })
    })

    const avgFps = fpsData.reduce((a, b) => a + b, 0) / fpsData.length
    console.log(`运行时FPS: ${fpsData.join(', ')}, 平均: ${avgFps.toFixed(1)}`)
    
    const minFps = Math.min(...fpsData)
    if (minFps < 30) {
      console.warn('警告: FPS低于30，可能存在卡顿问题')
    }
  })

  test('JavaScript执行时间监控', async ({ page }) => {
    await page.goto('/dashboard')
    
    const totalScriptTime = await page.evaluate(() => {
      const entries = performance.getEntriesByType('measure') as PerformanceMeasure[]
      return entries
        .filter(e => e.name.includes('script') || e.name.includes('vue'))
        .reduce((sum, e) => sum + e.duration, 0)
    })

    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      return {
        scriptDuration: navigation ? navigation.domContentLoadedEventEnd - navigation.responseEnd : 0
      }
    })

    console.log(`脚本执行时间: ${metrics.scriptDuration.toFixed(2)}ms`)
    
    if (metrics.scriptDuration > 2000) {
      console.warn('警告: JavaScript执行时间过长，建议优化')
    }
  })
})
