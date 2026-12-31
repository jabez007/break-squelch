import { test, expect, type Page } from '@playwright/test'
import { afterWatch } from './signed.ts'
import { saveFile } from './checkpoints.ts'

async function go(page:Page,...names:string[]) {
  for (const name of names) await page.getByRole('button',{name}).click()
}

async function open(page:Page,sound=false) {
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await page.context().setOffline(true)
  await go(page,sound?'Play with sound':'Play muted','Settings')
  await page.locator('input[type=file]').setInputFiles(await saveFile(afterWatch()))
  await go(page,'Replace progress','Look around','Basin map')
}

test('The driver and the landing clerk leave separate marks after a radio booking',async ({page})=>{
  test.setTimeout(55000)
  await open(page,true)
  const take = (...names:string[])=>go(page,...names)
  await take('Visit Millcross')
  await page.getByRole('button',{name:'Speak to Rowan'}).press('Enter')
  await expect(page.locator('.caption')).toContainText('without the speaker')
  await take('finally meet','Keep talking','Check public tally','Check blue tags','Offer the mill','Leave it pending')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button',{name:'Stop playback'})).toHaveCount(0)
  await take('Resume collection','Plan next trip','Visit Riverbend','Speak to Nia','What needs','Keep talking',
    'Plan a fallback','Return to Northlight','Use transceiver','Riverbend 146')
  const watch = () => page.locator('.site-banner button').filter({hasText:'Next watch'}).click()
  await watch()
  await take('Identify and test','Identify and ask')
  const task = page.locator('.dispatch')
  await expect(task).toContainText('[unclear]')
  await task.getByRole('textbox').fill('4 bags mill yard ?', {timeout:9000})
  await take('Settings')
  const file = page.waitForEvent('download')
  await take('Export save')
  await page.locator('input[type=file]').setInputFiles(await (await file).path())
  await take('Replace progress')
  await expect(task.getByRole('textbox')).toHaveValue('4 bags mill yard ?')
  await expect(task).toContainText('[unclear]')
  await expect(task.getByRole('button',{name:'Stop playback'})).toHaveCount(0)
  await task.getByText('Request repeat').click()
  await task.getByRole('textbox').fill('4 bags mill yard noon')
  await task.getByText('Record copy').click()
  await expect(task).toContainText('Meet the cart')
  await take('Look around','Basin map','Revisit Millcross','Wait for the cart','Witness four')
  await expect(page.getByAltText(/Both crates/)).toBeVisible()
  await take('Plan next trip','Revisit Riverbend','Landing tally')
  await expect(page.getByRole('button',{name:'Verify four'})).toBeVisible({timeout:2000})
  await take('Verify four','Speak to Nia','Agree to try simplex','A Second Pair','Departure schedule')
  await expect(page.locator('.ledger')).toContainText('Delivery verified')
  await take('Plan next trip','Revisit Millcross','Speak to Rowan')
  await expect(page.locator('.caption')).toContainText('all four arrived')
  await take('Return to Northlight','Basin map','Depart for Alder','Use portable rig')
  await watch()
  await take('Identify and test')
  await expect(task).toContainText('two positions')
  await take('Logbook')
  await expect(page.getByRole('dialog')).toContainText('Both positions checked')
})

test.describe('settlement roads at phone width',()=>{
  test.use({viewport:{width:375,height:812},hasTouch:true,reducedMotion:'reduce'})
  test('Nia first, then Millcross and a face-to-face booking without a radio transmission',async ({page})=>{
    await open(page)
    const tap = async (...names:string[])=>{
      for (const name of names) await page.getByRole('button',{name}).tap()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    }
    await tap('Visit Riverbend','Speak to Nia','What needs','Keep talking','Plan next trip','Visit Millcross')
    await tap('Blue seed tags','Public stores','Speak to Rowan','finally meet','Keep talking','Offer the mill')
    await tap('Plan next trip','Revisit Riverbend','Speak to Nia','Confirm mill cart','Departure schedule')
    await expect(page.locator('.ledger')).toContainText('Slot confirmed by Nia')
    await expect(page.locator('.ledger')).toContainText('Delivery unverified')
  })
})

test('a signed shift explains the hold and keyboard focus follows the conversation',async ({page})=>{
  await open(page)
  const key = async (name:string) => page.getByRole('button',{name}).press('Enter')
  await key('Visit Millcross')
  await key('Speak to Rowan')
  await key('finally meet')
  const sheet = page.locator('.town .speech')
  await key('Keep talking')
  await expect.soft(sheet).toBeFocused({timeout:500})
  await key('Check public tally')
  await expect.soft(sheet).toBeFocused({timeout:500})
  await expect.soft(sheet).toContainText('The North Landing hold belongs to the watch log',{timeout:500})
  await key('Check blue tags')
  await expect(sheet).toBeFocused({timeout:500})
})
