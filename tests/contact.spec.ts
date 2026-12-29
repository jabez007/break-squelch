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
  await expect(page.getByText('Offline ready')).toBeVisible()
  await page.context().setOffline(true)
  await page.reload()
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
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(dial).toHaveValue('146400')
  await dial.fill('146520')
  await choose(page, 'Listen', 'Hello?', 'Alder Lookout', 'Loud and clear')
  await expect(page.getByText('Mission complete')).toBeVisible()
  await choose(page, 'Review contact')
  await expect(page.getByRole('dialog')).toContainText('With feedback')
})

test('save preview, invalid import, clean restore and a stale tab', async ({page, browser}) => {
  await page.goto('./')
  await repair(page)
  await expect(page.getByText('Saved locally')).toBeVisible()
  const other = await page.context().newPage()
  await other.goto(page.url())
  await expect(other.getByText('Saved locally')).toBeVisible()
  await choose(page, 'Up 5 kHz')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await choose(other, 'AM')
  await expect(other.getByRole('alert')).toContainText('Another tab')
  await choose(page, 'Settings')
  const file = page.waitForEvent('download')
  await choose(page, 'Export save')
  const path = await (await file).path()
  const fresh = await browser.newPage({viewport:{width:390,height:844}})
  await fresh.goto(page.url())
  await choose(fresh, 'Settings')
  const input = fresh.locator('input[type=file]')
  await input.setInputFiles({name:'bad.json', mimeType:'application/json',buffer:Buffer.from('{}')})
  await expect(fresh.getByRole('alert')).toContainText('unchanged')
  await input.setInputFiles(path)
  await expect(fresh.getByText(/Replace progress with/)).toContainText('Find a transmission')
  await expect(fresh.locator('article')).toContainText('Inspect the circuit')
  await choose(fresh, 'Replace progress')
  await expect(fresh.getByText('Saved locally')).toBeVisible()
  await fresh.reload()
  await expect(fresh.getByRole('slider', {name:'Tune frequency'})).toHaveValue('146405')
  await expect(fresh.locator('article')).toContainText('FM')
  expect(await fresh.evaluate(() => document.body.scrollWidth)).toBe(390)
  await fresh.close()
})
