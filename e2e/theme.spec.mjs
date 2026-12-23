import { expect, test } from '@playwright/test'

test('choose and remember a theme from the menu', async ({ page }) => {
  await page.goto('/en')
  const trigger = page.getByRole('button', { name: 'Choose theme' })
  await trigger.click()
  await expect(page.getByRole('menuitemradio')).toHaveCount(3)
  await page.getByRole('menuitemradio', { name: 'Light Theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await trigger.click()
  await expect(page.getByRole('menuitemradio', { name: 'Light Theme' })).toHaveAttribute('aria-checked', 'true')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(trigger).toBeFocused()
})
