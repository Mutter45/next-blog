import { test, expect } from '@playwright/test'
test('mobile daily picks and missing archive date', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.goto('/zh')
  await page.getByRole('link', { name: '每日推荐', exact: true }).click()
  await expect(page.getByRole('listitem').getByRole('link').first()).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.goto('/en/trending?date=2000-01-01')
  await expect(page.getByText('No snapshot for that date.')).toBeVisible()
  await page.getByRole('link', { name: 'Latest ranking' }).click()
  await expect(page.getByRole('combobox')).toBeVisible()
})
