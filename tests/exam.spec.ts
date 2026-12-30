import { test, expect } from '@playwright/test'
import { paper, figure } from '../src/technician/exam.ts'

test('the US plan checks occupied bandwidth and records assistance without moving story time',async ({page}) => {
  await page.goto('./')
  const click = (name:string) => page.getByRole('button',{name}).click()
  await click('Settings')
  await click('Technician checkpoint')
  await click('US operating plan')
  await page.getByLabel('Control operator').selectOption({label:'Designated licensed Technician'})
  await page.getByLabel('Dial in kHz').selectOption('28499')
  await page.getByLabel('Peak envelope power').selectOption({label:'10 W'})
  await page.getByLabel('Station identification').selectOption('both')
  await click('Check operating plan')
  await expect(page.getByRole('dialog')).toContainText('whole signal')
  await page.getByLabel('Dial in kHz').selectOption('28400')
  await click('Check operating plan')
  await expect(page.getByRole('dialog')).toContainText('Feedback-assisted')
  await click('Return to checkpoint')
  await click('T1B')
  await expect(page.getByRole('dialog')).toContainText('28400 kHz')
  await click('Close')
  await expect(page.getByRole('button',{name:'Inspect the circuit'})).toBeVisible()
})

test('an optional offline exam resumes, renders diagrams and leaves the mission untouched',async ({page}) => {
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await page.context().setOffline(true)
  const button = (name:string) => page.getByRole('button',{name}).click()
  await button('Settings')
  await button('Practice exam')
  await button('Start practice exam')
  const dialog = page.getByRole('dialog')
  const form = paper(1)
  let diagrams = 0
  for (const [i,q] of form.entries()) {
    if (i === 8) {
      await button('Close')
      await expect(page.getByText('Saved locally')).toBeVisible()
      await page.reload()
      await button('Settings')
      await button('Practice exam')
    }
    await expect(dialog).toContainText(q.id)
    if (figure(q.text)) {
      await expect.poll(() => dialog.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      diagrams++
    }
    await dialog.locator('.answers button').nth(i < 26 ? q.answer : (q.answer+1)%4).click()
  }
  expect(diagrams).toBeGreaterThan(0)
  await expect(dialog).toContainText('26 / 35 · Practice pass')
  await expect(dialog.locator('details')).toHaveCount(9)
  await button('Close')
  await expect(page.getByRole('button',{name:'Inspect the circuit'})).toBeVisible()
})
