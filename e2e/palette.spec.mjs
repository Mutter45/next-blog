import { expect, test } from '@playwright/test'

test('customize and restore blog colors', async ({ page }) => {
  await page.goto('/en')
  const trigger = page.getByRole('button', { name: 'Open color palette' })
  await trigger.click()
  await page.getByRole('button', { name: 'Sky blue' }).click()
  await expect(page.getByRole('button', { name: 'Sky blue' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('style', /--brand-color: #65a9ff/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('style', /--brand-color: #65a9ff/)
  await trigger.click()
  await page.getByRole('textbox', { name: 'HEX' }).fill('#e84672')
  await expect(page.locator('html')).toHaveAttribute('style', /--brand-color: #e84672/)
  await page.getByRole('button', { name: 'Reset to default' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('style', /--brand-color/)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})
