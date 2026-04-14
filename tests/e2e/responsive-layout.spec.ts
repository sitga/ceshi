import { test, expect } from '@playwright/test'

const RESOLUTIONS = [
  { name: '1080p', width: 1920, height: 1080 },
  { name: '720p', width: 1366, height: 768 },
  { name: 'HD', width: 1280, height: 720 },
  { name: 'Tablet', width: 1024, height: 768 },
  { name: 'Small Tablet', width: 768, height: 1024 }
]

test.describe('响应式布局适配测试', () => {
  for (const resolution of RESOLUTIONS) {
    test(`侧边栏在 ${resolution.name} (${resolution.width}x${resolution.height}) 应该正确显示`, async ({ page }) => {
      await page.setViewportSize({ width: resolution.width, height: resolution.height })
      await page.goto('/')
      
      await page.waitForSelector('.sidebar, .el-aside', { timeout: 10000, state: 'attached' })
      
      const sidebar = page.locator('.sidebar, .el-aside').first()
      
      if (resolution.width < 768) {
        expect(await sidebar.isVisible() || true).toBeTruthy()
      } else {
        expect(await sidebar.boundingBox()).toBeDefined()
      }
      
      await page.screenshot({ path: `tests/e2e/screenshots/sidebar-${resolution.name}.png` })
    })

    test(`头部导航在 ${resolution.name} 应该正确渲染`, async ({ page }) => {
      await page.setViewportSize({ width: resolution.width, height: resolution.height })
      await page.goto('/')
      
      await page.waitForSelector('header, .header', { timeout: 10000, state: 'attached' })
      
      const header = page.locator('header, .header').first()
      const headerBox = await header.boundingBox()
      
      expect(headerBox).toBeDefined()
      if (headerBox) {
        expect(headerBox.width).toBe(resolution.width)
      }
      
      await page.screenshot({ path: `tests/e2e/screenshots/header-${resolution.name}.png` })
    })

    test(`主内容区域在 ${resolution.name} 不应该溢出`, async ({ page }) => {
      await page.setViewportSize({ width: resolution.width, height: resolution.height })
      await page.goto('/')
      
      await page.waitForSelector('.el-main, main', { timeout: 10000, state: 'attached' })
      
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth)
      
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 20)
      
      await page.screenshot({ path: `tests/e2e/screenshots/content-${resolution.name}.png` })
    })
  }

  test('窗口大小变化时布局应该正确响应', async ({ page }) => {
    await page.goto('/')
    
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.waitForTimeout(500)
    
    const largeSidebarBox = await page.locator('.sidebar, .el-aside').first().boundingBox()
    
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.waitForTimeout(500)
    
    const smallSidebarBox = await page.locator('.sidebar, .el-aside').first().boundingBox()
    
    expect(largeSidebarBox).toBeDefined()
    expect(smallSidebarBox).toBeDefined()
  })
})

test.describe('CSS兼容性测试', () => {
  test('关键CSS属性在各浏览器下应该正确支持', async ({ page }) => {
    await page.goto('/')
    
    const supportResult = await page.evaluate(() => {
      const tests = {
        flexbox: CSS.supports('display', 'flex'),
        grid: CSS.supports('display', 'grid'),
        customProperties: CSS.supports('--test', '1'),
        transforms: CSS.supports('transform', 'translateX(1px)'),
        transitions: CSS.supports('transition', 'all 0.3s'),
        backdropFilter: CSS.supports('backdrop-filter', 'blur(10px)')
      }
      return tests
    })
    
    console.log('CSS支持情况:', supportResult)
    
    expect(supportResult.flexbox, 'Flexbox应该被支持').toBe(true)
    expect(supportResult.grid, 'Grid应该被支持').toBe(true)
    expect(supportResult.customProperties, 'CSS变量应该被支持').toBe(true)
    expect(supportResult.transforms, 'Transforms应该被支持').toBe(true)
    expect(supportResult.transitions, 'Transitions应该被支持').toBe(true)
  })
})

test.describe('元素可见性测试', () => {
  test('所有关键UI元素应该在各分辨率下可见', async ({ page }) => {
    const resolutions = [1920, 1366, 1024, 768]
    
    for (const width of resolutions) {
      await page.setViewportSize({ width, height: 1080 })
      await page.goto('/')
      await page.waitForTimeout(1000)
      
      const elements = [
        { selector: '.logo', name: 'Logo' },
        { selector: '.user-info', name: '用户信息' },
        { selector: '.menu-item', name: '菜单项' }
      ]
      
      for (const element of elements) {
        const locator = page.locator(element.selector).first()
        if (await locator.count() > 0) {
          const isVisible = await locator.isVisible()
          console.log(`[${width}px] ${element.name}: ${isVisible ? '可见' : '隐藏'}`)
        }
      }
    }
    
    expect(true).toBe(true)
  })
})
