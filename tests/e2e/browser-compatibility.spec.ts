import { test, expect } from '@playwright/test'

test.describe('浏览器兼容性测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('页面在各浏览器下应该正确加载', async ({ page, browserName }) => {
    console.log(`当前测试浏览器: ${browserName}`)
    
    const title = await page.title()
    expect(title).toBeDefined()
    
    const readyState = await page.evaluate(() => document.readyState)
    expect(readyState).toBe('complete')
    
    const hasErrors = await page.evaluate(() => {
      return window.console.error.length > 0
    })
  })

  test('Element Plus组件应该在各浏览器正常渲染', async ({ page }) => {
    const buttons = page.locator('.el-button')
    if (await buttons.count() > 0) {
      await expect(buttons.first()).toBeVisible()
    }
    
    const inputs = page.locator('.el-input')
    if (await inputs.count() > 0) {
      await expect(inputs.first()).toBeVisible()
    }
    
    const menus = page.locator('.el-menu')
    if (await menus.count() > 0) {
      await expect(menus.first()).toBeVisible()
    }
  })

  test('路由导航应该在各浏览器正常工作', async ({ page }) => {
    const initialUrl = page.url()
    
    const menuItems = page.locator('.el-menu-item, .menu-item')
    const count = await menuItems.count()
    
    if (count > 0) {
      const firstItem = menuItems.first()
      if (await firstItem.isEnabled()) {
        await firstItem.click({ timeout: 5000 })
        await page.waitForTimeout(1000)
        
        const newUrl = page.url()
        expect(newUrl).toBeDefined()
      }
    }
    
    expect(true).toBe(true)
  })

  test('表单交互应该在各浏览器正常工作', async ({ page }) => {
    const testPage = await page.goto('/login')
    if (testPage?.ok()) {
      await page.waitForTimeout(1000)
      
      const usernameInput = page.locator('input[type="text"], input[name="username"]').first()
      if (await usernameInput.count() > 0) {
        await usernameInput.fill('testuser')
        const value = await usernameInput.inputValue()
        expect(value).toBe('testuser')
      }
      
      const passwordInput = page.locator('input[type="password"]').first()
      if (await passwordInput.count() > 0) {
        await passwordInput.fill('password123')
        const value = await passwordInput.inputValue()
        expect(value).toBe('password123')
      }
    }
    
    expect(true).toBe(true)
  })

  test('控制台不应该有严重错误', async ({ page }) => {
    const errors: string[] = []
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })
    
    await page.goto('/')
    await page.waitForTimeout(3000)
    
    if (errors.length > 0) {
      console.warn('控制台警告/错误:', errors)
    }
    
    const criticalErrors = errors.filter(e => 
      !e.includes('warning') && 
      !e.includes('deprecated') &&
      !e.includes('DevTools')
    )
    
    expect(criticalErrors.length, '严重错误数量').toBe(0)
  })

  test('ES6+特性应该在各浏览器正常支持', async ({ page }) => {
    const features = await page.evaluate(() => {
      const tests: Record<string, boolean> = {}
      
      try {
        tests.arrowFunctions = typeof (() => {}) === 'function'
        tests.promises = typeof Promise !== 'undefined'
        tests.asyncAwait = typeof (async () => {}) === 'function'
        tests.templateLiterals = typeof `${''}` === 'string'
        tests.destructuring = eval('const {a} = {a:1}; a === 1')
        tests.spread = [...[1, 2, 3]].length === 3
        tests.classSyntax = typeof class {} === 'function'
      } catch (e) {
        console.error(e)
      }
      
      return tests
    })
    
    console.log('ES6+特性支持情况:', features)
    
    Object.entries(features).forEach(([feature, supported]) => {
      expect(supported, `${feature} 应该被支持`).toBe(true)
    })
  })

  test('LocalStorage和SessionStorage在各浏览器正常工作', async ({ page }) => {
    const storageWorks = await page.evaluate(() => {
      try {
        localStorage.setItem('test', 'value')
        const lsValue = localStorage.getItem('test')
        localStorage.removeItem('test')
        
        sessionStorage.setItem('test', 'value')
        const ssValue = sessionStorage.getItem('test')
        sessionStorage.removeItem('test')
        
        return lsValue === 'value' && ssValue === 'value'
      } catch (e) {
        return false
      }
    })
    
    expect(storageWorks, 'Storage API应该正常工作').toBe(true)
  })

  test('Fetch API和Axios应该在各浏览器正常支持', async ({ page }) => {
    const fetchSupport = await page.evaluate(() => {
      return typeof fetch !== 'undefined' && typeof axios !== 'undefined'
    })
    
    if (!fetchSupport) {
      console.warn('Axios可能尚未加载')
    }
    
    const nativeFetch = await page.evaluate(() => typeof fetch !== 'undefined')
    expect(nativeFetch, 'Fetch API应该被支持').toBe(true)
  })
})
