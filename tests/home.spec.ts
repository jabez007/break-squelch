import { test, expect, type Page } from '@playwright/test'
import { firstContact, saveFile } from './checkpoints.ts'

async function click(page:Page,...names:string[]) {
  for (const name of names) await page.getByRole('button',{name}).click()
}
async function photo(page:Page,name:string) {
  if (!process.env.NORTHLIGHT_SHOTS) return
  await page.evaluate(() => window.scrollTo(0,0))
  await page.waitForTimeout(900)
  await page.screenshot({path:process.env.NORTHLIGHT_SHOTS+'/'+name+'.png'})
}
async function morning(page:Page) {
  await click(page,'Rest at Northlight')
  await expect(page.getByText(/The First Morning/)).toBeVisible()
  await expect(page.locator('.world')).toContainText('Day 2 · 07:20')
  await page.getByRole('button',{name:'Work board',exact:true}).press('Enter')
  await page.getByLabel('Nickname').fill('Pine')
  await page.getByLabel('Reason to stay').selectOption('Connect')
  await page.getByLabel('Radio and electronics').selectOption('New')
  await click(page,'Sign your page')
  await expect(page.locator('.station-bar')).toContainText('Pine')
  await click(page,'Use transceiver','Millcross 146','Make call')
  await expect(page.getByText(/Morning, Northlight/)).toBeVisible()
  await click(page,'Look around')
}

test.describe('narrow offline shack',()=>{
  test.use({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  test('defer a round, edit the log and resume without replay',async ({page})=>{
    await page.goto('./')
    await expect(page.getByText('Offline ready')).toBeVisible()
    await page.context().setOffline(true)
    await click(page,'Play muted','Settings')
    await page.locator('input[type=file]').setInputFiles(await saveFile(firstContact()))
    await click(page,'Replace progress')
    await morning(page)
    await click(page,'Work board','Defer to Day 4')
    await expect(page.getByRole('dialog')).toContainText('Day 4 · 07:20')
    await page.getByLabel('Nickname').fill('Spruce')
    await click(page,'Sign your page')
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button',{name:'Stop playback'})).toHaveCount(0)
    await click(page,'Look around')
    await expect(page.locator('.station-bar')).toContainText('Spruce')
    await expect(page.locator('.station-bar')).toContainText('Day 4')
    await click(page,'Work board','Wait for check-in','Close board')
    await expect(page.locator('.world')).toContainText('Day 4 · 07:20')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await photo(page,'mobile')
  })
})
