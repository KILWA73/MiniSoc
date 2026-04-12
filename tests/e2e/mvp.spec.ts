import { test, expect, type Page } from '@playwright/test'

const E2E_PASSWORD = 'E2E_Test_Admin_Pass_12'

test.describe('MiniSOC web MVP', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/ai/**', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.continue()
        return
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          response: 'E2E stub: model output.',
          conversation_id: 1,
          model_used: 'ollama',
        }),
      })
    })
  })

  async function login(page: Page) {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: /MINISOC/i })).toBeVisible()
    await page.getByTestId('login-email').fill('admin@minisoc.local')
    await page.getByTestId('login-password').fill(E2E_PASSWORD)
    await page.getByTestId('login-submit').click()
    await expect(page).toHaveURL(/\/dashboard/)
  }

  test('login and dashboard', async ({ page }) => {
    await login(page)
    await expect(page.getByRole('heading', { name: /Security Overview/i })).toBeVisible()
  })

  test('alerts list and acknowledge', async ({ page }) => {
    await login(page)
    await page.getByTestId('nav-alerts').click()
    await expect(page).toHaveURL(/\/alerts/)
    await expect(page.getByRole('heading', { name: /Alert Queue/i })).toBeVisible()
    await expect(page.getByText(/SSH Brute Force/i).first()).toBeVisible({ timeout: 15_000 })
    await page.getByText(/SSH Brute Force/i).first().click()
    const ack = page.getByRole('button', { name: /Acknowledge/i }).first()
    if (await ack.isVisible()) {
      await ack.click()
      await expect(ack).toBeDisabled({ timeout: 10_000 })
    }
  })

  test('incident workflow with API-created incident', async ({ page, request }) => {
    const loginRes = await request.post('http://127.0.0.1:8799/api/auth/login', {
      form: { username: 'admin@minisoc.local', password: E2E_PASSWORD },
    })
    expect(loginRes.ok()).toBeTruthy()
    const { access_token: token } = await loginRes.json()

    const created = await request.post('http://127.0.0.1:8799/api/incidents/', {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      data: JSON.stringify({
        title: 'E2E incident',
        severity: 'high',
        description: 'Created by Playwright',
      }),
    })
    expect(created.ok()).toBeTruthy()
    const incident = await created.json()

    await login(page)
    await page.getByTestId('nav-incidents').click()
    const incidentEntry = page.getByText('E2E incident').first()
    await expect(incidentEntry).toBeVisible({ timeout: 15_000 })
    await incidentEntry.click()
    await page.getByRole('button', { name: /Investigate/i }).click()
    await page.locator('textarea[placeholder="Add analyst note..."]').fill('E2E note body')
    await page.getByRole('button', { name: /Save Note/i }).click()
    await expect(page.getByText('E2E note body')).toBeVisible({ timeout: 10_000 })
    await page.getByRole('button', { name: /Close/i }).click()
    expect(incident.id).toBeTruthy()
  })

  test('AI analyst chat (stubbed)', async ({ page }) => {
    await login(page)
    await page.getByTestId('nav-ai').click()
    await expect(page).toHaveURL(/\/ai/)
    await expect(page.getByRole('heading', { name: /AI Analyst/i })).toBeVisible()
    await page.getByPlaceholder(/Ask MiniSOC/i).fill('Hello E2E')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText(/E2E stub/i)).toBeVisible({ timeout: 15_000 })
  })

  test('admin page loads', async ({ page }) => {
    await login(page)
    await page.getByTestId('nav-admin').click()
    await expect(page.getByRole('heading', { name: /Control Plane/i })).toBeVisible()
    await expect(page.getByText(/Desktop Runtime|Integration Modules/i).first()).toBeVisible()
  })
})
