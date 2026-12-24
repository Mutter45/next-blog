import { test, expect } from '@playwright/test'

for (const width of [320, 768, 1440]) {
  test('responsive layout at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const path of [
      '/zh',
      '/en/blog',
      '/zh/blog/leetcode-reverse-list',
      '/zh/commits',
      '/en/about',
      '/zh/trending',
    ]) {
      await page.goto(path)
      const main = page.getByRole('main')
      await expect(main).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const layout = await main.evaluate((el) => ({
        width: el.clientWidth,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        gap:
          document.documentElement.scrollHeight -
          document.querySelector('body footer:last-of-type')?.getBoundingClientRect().bottom,
      }))
      expect(layout.overflow, path).toBeLessThanOrEqual(1)
      expect(layout.width, path).toBe(Math.min(width - (width <= 640 ? 32 : 48), 1240))
      if (path === '/en/about') expect(Math.abs(layout.gap)).toBeLessThanOrEqual(1)
      if (path === '/zh') {
        await expect(page.locator('nav svg path[pathLength]').first()).toHaveCSS(
          'animation-name',
          'none',
        )
        await expect(page.locator('main section').first()).toHaveCSS('display', 'grid')
      }
    }
  })
}
