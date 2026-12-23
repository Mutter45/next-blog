import { expect, test } from '@playwright/test'

test('filter, search and navigate to an article', async ({ page }) => {
  await page.goto('/en/blog')
  await expect(page.getByRole('heading', { name: 'Redesigning My Blog with AI: From UI Iteration to an Animated Signature' })).toBeVisible()
  await page.getByRole('button', { name: /leetcode/i }).click()
  await expect(page.locator('article')).toHaveCount(2)
  await page.getByRole('searchbox').fill('Two Sum')
  await expect(page.locator('article')).toHaveCount(1)
  await page.getByRole('link', { name: 'Read More' }).click()
  await expect(page).toHaveURL(/\/en\/blog\/leetcode-two-sum/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Two Sum')
})

test('read the AI redesign article in both languages', async ({ page }) => {
  await page.goto('/zh/blog/ai-assisted-blog-redesign')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('用 AI 改造个人博客：从界面迭代到动态签名')
  await page.getByRole('button', { name: '切换语言' }).click()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page).toHaveURL(/\/en\/blog\/ai-assisted-blog-redesign/)
  await expect(page.getByRole('heading', { level: 2, name: 'Drawing the signature in SVG' })).toBeVisible()
})

test('switch language while preserving the article', async ({ page }) => {
  await page.goto('/en/blog/leetcode-reverse-list')
  await page.getByRole('button', { name: 'Change language' }).click()
  await page.getByRole('button', { name: '中文' }).click()
  await expect(page).toHaveURL(/\/zh\/blog\/leetcode-reverse-list/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('反转链表')
})

test('share falls back to copying the article URL', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text) => { window.copiedUrl = text } },
    })
  })
  await page.goto('/en/blog/leetcode-two-sum')
  await page.getByRole('button', { name: 'Share', exact: true }).first().click()
  await expect(page.getByRole('status').first()).toHaveText('Link copied')
  expect(await page.evaluate(() => window.copiedUrl)).toContain('/en/blog/leetcode-two-sum')
})
