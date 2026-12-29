import { test, expect, type Page } from '@playwright/test'

async function choose(page: Page, ...buttons: string[]) {
  for (const name of buttons) await page.getByRole('button', {name}).click()
}

async function repair(page: Page) {
  await choose(page, 'Inspect the circuit', 'Supply', 'After fuse', 'Open fuse',
    'Power on', 'Fit spare', 'Power off', 'Continue')
}

test('First Contact with a detuned radio and interrupted expedition', async ({ page }) => {
  await page.goto('./')
  await choose(page, 'What happened')
  await repair(page)
  const dial = page.getByRole('slider', {name: 'Tune frequency'})
  await dial.fill('146515')
  await choose(page, 'Listen')
  await expect(page.getByText(/Center the signal/)).toBeVisible()
  await choose(page, 'Up 5 kHz', 'AM', 'Listen')
  await expect(page.getByText(/Distorted carrier/)).toBeVisible()
  await choose(page, 'FM', 'Listen', 'Log transmission', 'Pack meter', 'Hike', 'Inspect the tester',
    'After fuse', 'Load input', 'Broken lead', 'Power on', 'Fit spare', 'Return to shack', 'Hike')
  await expect(page.getByRole('button', {name:'Inspect the tester'})).toBeVisible()
  await choose(page, 'Inspect the tester', 'Power off', 'Continue', 'Take microphone',
    'Return to shack', 'Connect microphone')
  await expect(dial).toHaveValue('146400')
  await dial.fill('146520')
  await choose(page, 'Listen', 'Hello?', 'Alder Lookout', 'Loud and clear')
  await expect(page.getByText('Mission complete')).toBeVisible()
  await choose(page, 'Review contact')
  await expect(page.getByRole('dialog')).toContainText('With feedback')
})
