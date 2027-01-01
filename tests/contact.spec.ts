import { readFileSync } from 'node:fs'
import { test, expect, type Page } from '@playwright/test'
import { firstContact, saveFile } from './checkpoints.ts'
import { newGame } from '../src/game.ts'
import { encode } from '../src/save.ts'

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
  await expect(page.locator('.status')).toContainText('Damaged')
  await choose(page, "Ev's log")
  const notes = page.getByRole('dialog')
  await expect(notes).toContainText('eleven months')
  await choose(page, 'Close', 'Wall clock')
  await expect(notes).toContainText('Time uncertain')
  await page.keyboard.press('Escape')
  await choose(page, 'Basin map')
  await expect(notes).toContainText('Millcross · Unconfirmed')
  await expect(notes).not.toContainText('Alder Ridge')
  await choose(page, 'Close', 'What happened')
  await expect(page.locator('article')).toContainText('Eleven months')
  await repair(page)
  await choose(page, 'Wait 10 minutes', 'Listen')
  await expect(page.getByText('Skip to next window')).toBeVisible()
  await choose(page, 'Skip to next window')
  const dial = page.getByRole('slider', {name: 'Tune frequency'})
  await dial.fill('146515')
  await choose(page, 'Listen')
  await expect(page.getByText(/Center the signal/)).toBeVisible()
  await choose(page, 'Up 5 kHz', 'AM', 'Listen')
  await expect(page.getByText(/Distorted carrier/)).toBeVisible()
  await choose(page, 'FM', 'Listen','Skip playback','Log transmission','Skip playback', 'Logbook')
  const log = page.getByRole('dialog')
  await expect(log).toContainText('19:20 local')
  await expect(log).toContainText('One-way reception')
  await expect(log).not.toContainText('dispatch')
  await choose(page, 'Close')
  await expect(page.locator('article')).toContainText('cord on our mic is split')
  await choose(page, 'Basin map')
  await expect(notes).toContainText('Millcross · Heard only')
  await expect(notes).not.toContainText('Alder Ridge')
  await choose(page, 'Close', 'Pack meter', 'Ride to Larch', 'Inspect the tester',
    'After fuse', 'Load input', 'Broken lead', 'Power on', 'Fit spare', 'Return to shack', 'Ride to Larch')
  await expect(page.getByRole('button', {name:'Inspect the tester'})).toBeVisible()
  await choose(page, 'Inspect the tester', 'Power off', 'Continue', 'Take microphone',
    'Return to shack', 'Connect microphone')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(dial).toHaveValue('146400')
  await choose(page, 'Skip to next window')
  await dial.fill('146520')
  await choose(page, 'Listen','Skip playback','Hello?','Millcross, this is Northlight','Skip playback','Loud and clear','Skip playback')
  await expect(page.getByText('Mission complete')).toBeVisible()
  await expect(page.locator('article')).toContainText('Riverbend')
  await choose(page, 'Review contact')
  await expect(log).toContainText('T5A · Guided · First try')
  await expect(log).toContainText('T7D · Independent · First try')
  await expect(log).toContainText('T2A · Guided · After feedback')
  await expect(log).not.toContainText('dispatch')
  await choose(page, 'Close', 'Ask Rowan')
  await expect(page.locator('article')).toContainText('dispatch')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await choose(page, 'Review contact')
  await expect(log).toContainText('Witness account')
  await expect(log).toContainText('battery radio')
  await choose(page, 'Close', 'Basin map')
  await expect(notes).toContainText('Millcross · Two-way contact')
  await expect(notes).toContainText('Alder Ridge')
  await expect(notes).toContainText('Riverbend')
  await choose(page, 'Close', 'Play again', 'Restart from the beginning')
  await expect(page.getByRole('button', {name:'Inspect the circuit'})).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', {name:'12 V power circuit'})).toBeFocused()
  await choose(page, 'Settings', 'Restart mission', 'Restart from the beginning')
  await expect(page.getByRole('button', {name:'Settings'})).toBeFocused()
  await choose(page, 'Basin map')
  await expect(notes).not.toContainText('Alder Ridge')
})

test('reading the manual at Larch guides the diagnosis without costing a try', async ({page}) => {
  await page.goto('./')
  await repair(page)
  await page.getByRole('slider', {name: 'Tune frequency'}).fill('146520')
  await choose(page, 'Listen','Skip playback','Log transmission','Skip playback', 'Pack meter', 'Ride to Larch',
    'Inspect the tester', 'Field manual', 'Close')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await choose(page, 'After fuse', 'Load input', 'Broken lead', 'Logbook')
  await expect(page.getByRole('dialog')).toContainText('T7D · Guided · First try')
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
  await expect(fresh.getByRole('alert')).toContainText('Invalid or incompatible')
  await input.setInputFiles({name:'future.json', mimeType:'application/json',buffer:Buffer.from('{"version":99}')})
  await expect(fresh.getByRole('alert')).toContainText('newer version')
  await input.setInputFiles(path)
  await expect(fresh.getByText(/Replace progress with/)).toContainText('Find a transmission')
  await expect(fresh.locator('article')).toContainText('Inspect the circuit')
  await choose(fresh, 'Replace progress')
  await expect(fresh.getByRole('button', {name:'Settings'})).toBeFocused()
  await expect(fresh.getByText('Saved locally')).toBeVisible()
  await fresh.reload()
  await expect(fresh.getByRole('slider', {name:'Tune frequency'})).toHaveValue('146405')
  await expect(fresh.locator('article')).toContainText('FM')
  expect(await fresh.evaluate(() => document.body.scrollWidth)).toBe(390)
  await fresh.close()
})

for (const earlier of ['valid', 'damaged']) {
  test('a slow ' + earlier + ' import cannot change the latest preview', async ({page}) => {
    await page.goto('./')
    await choose(page, 'Settings')
    const input = page.locator('input[type=file]')
    // Hold the first validation after the browser computes its checksum.
    const gate = await page.evaluateHandle(() => {
      const digest = crypto.subtle.digest.bind(crypto.subtle)
      let signal!: () => void
      let release!: () => void
      const ready = new Promise<void>(resolve => { signal = resolve })
      const resume = new Promise<void>(resolve => { release = resolve })
      crypto.subtle.digest = async (algorithm, data) => {
        crypto.subtle.digest = digest
        const value = await digest(algorithm, data)
        signal()
        await resume
        return value
      }
      return {ready, release}
    })
    const raw = await encode(newGame())
    const first = earlier === 'valid' ? raw : raw.replace('146400', '146405')
    await input.setInputFiles({name:'first.json', mimeType:'application/json', buffer:Buffer.from(first)})
    await gate.evaluate(g => g.ready)
    await input.setInputFiles(await saveFile(firstContact()))
    const preview = page.getByText(/Replace progress with/)
    await expect(preview).toContainText('Mission complete')
    await gate.evaluate(g => g.release())
    await expect(preview).toContainText('Mission complete')
    await expect(page.getByRole('alert')).toHaveCount(0)
    await choose(page, 'Replace progress')
    await expect(page.getByRole('button', {name:'The Regional Network'})).toBeVisible()
  })
}

test('a tablet operator predicts current and recovers a backup checkpoint', async ({browser, baseURL}) => {
  const page = await browser.newPage({viewport:{width:820,height:1024}, hasTouch:true})
  await page.goto(baseURL!)
  await page.getByRole('button', {name:'Inspect the circuit'}).tap()
  await choose(page, 'Hint', 'Supply', 'After fuse', 'Open fuse', 'Power on', 'Fit spare', 'Power off', 'It will double')
  await expect(page.getByText('0.250 A')).toBeVisible()
  await expect(page.getByText('Saved locally')).toBeVisible()
  await choose(page, 'Continue')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await writeCurrent(page, 'broken')
  await expect(page.getByRole('alert')).toContainText('Restored the previous checkpoint')
  await choose(page, 'Logbook')
  await expect(page.getByRole('dialog')).toContainText('T5A · Guided · First try')
  await expect(page.getByRole('dialog')).toContainText('halved the current')
  await choose(page, 'Close', 'Continue')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.close()
})

test('storage denial still leaves the session playable', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {get() { throw new DOMException('Storage unavailable') }})
  })
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('Cannot load')
  await choose(page, 'Inspect')
  await expect(page.getByText('DC voltmeter')).toBeVisible()
})

async function writeCurrent(page: Page, value: string) {
  await page.evaluate(async raw => {
    const db = await new Promise<IDBDatabase>(resolve => {
      const request = indexedDB.open('break-squelch')
      request.onsuccess = () => resolve(request.result)
    })
    const tx = db.transaction('saves', 'readwrite')
    tx.objectStore('saves').put(raw, 'current')
    await new Promise(resolve => { tx.oncomplete = resolve })
    db.close()
  }, value)
  await page.reload()
}

for (const recovery of ['restart', 'import']) {
  test('an unreadable first save can be replaced by ' + recovery, async ({page}) => {
    await page.goto('./')
    await choose(page, 'Inspect the circuit', 'Settings')
    await expect(page.getByText('Saved locally')).toBeAttached()
    const download = page.waitForEvent('download')
    await choose(page, 'Export save')
    const file = await (await download).path()
    await writeCurrent(page, 'broken')
    await expect(page.getByRole('alert')).toContainText('unreadable')
    await choose(page, 'Inspect the circuit')
    await page.reload()
    await expect(page.getByRole('alert')).toContainText('unreadable')
    await choose(page, 'Settings')
    if (recovery === 'restart') {
      await choose(page, 'Restart mission', 'Restart from the beginning')
    } else {
      await page.locator('input[type=file]').setInputFiles(file)
      await choose(page, 'Replace progress')
    }
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await expect(page.getByText(recovery === 'restart' ? 'Inspect the circuit' : 'DC voltmeter')).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
  })
}

for (const version of [4,5]) test('format '+version+' stays in place until explicit replacement',async ({page})=>{
  await page.goto('./')
  await repair(page)
  await expect(page.getByText('Saved locally')).toBeVisible()
  // First Contact exports from Alpha 4A and the merged Alpha 4B builds.
  const file = 'tests/fixtures/first-contact-format-'+version+'.json'
  await writeCurrent(page, readFileSync(file,'utf8'))
  const warning = page.getByRole('alert')
  await expect(warning).toContainText('earlier progress')
  await expect(warning).toContainText('Settings')
  await expect(warning).toContainText('Export save')
  await expect(warning).toContainText('Autosave is paused')
  await choose(page,'Inspect the circuit')
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Unsupported development save')
  await choose(page,'Settings')
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByRole('dialog')).toContainText('only format 6')
  await choose(page,'Restart mission','Restart from the beginning')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('a newer save stays intact even with a usable backup', async ({page}) => {
  await page.goto('./')
  await repair(page)
  await expect(page.getByText('Saved locally')).toBeVisible()
  await writeCurrent(page, JSON.stringify({version:99}))
  await expect(page.getByRole('alert')).toContainText('newer version')
  await choose(page,'Inspect the circuit','Settings','Restart mission','Restart from the beginning')
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('newer version')
})

test('an older tab releases its database connection during an upgrade', async ({page}) => {
  await page.goto('./')
  await choose(page, 'Inspect the circuit')
  await expect(page.getByText('Saved locally')).toBeVisible()
  const other = await page.context().newPage()
  await other.goto(page.url())
  await expect(other.getByText('Saved locally')).toBeVisible()
  const result = await other.evaluate(() => new Promise<string>(resolve => {
    const request = indexedDB.open('break-squelch', 2)
    request.onblocked = () => resolve('blocked')
    request.onsuccess = () => { request.result.close(); resolve('upgraded') }
  }))
  expect(result).toBe('upgraded')
  await choose(page, 'Supply')
  await expect(page.getByRole('alert')).toContainText('Reload')
})

test('a burst of tuning changes saves the last frequency without queuing every step', async ({page}) => {
  await page.goto('./')
  await repair(page)
  await expect(page.getByText('Saved locally')).toBeVisible()
  const dial = page.getByRole('slider', {name:'Tune frequency'})
  await dial.evaluate(input => {
    const put = IDBObjectStore.prototype.put
    input.dataset.writes = '0'
    IDBObjectStore.prototype.put = function (raw, key) {
      if (key === 'current') input.dataset.writes = String(Number(input.dataset.writes) + 1)
      return put.call(this, raw, key)
    }
    for (let khz = 146405; khz <= 146600; khz += 5) {
      (input as HTMLInputElement).value = String(khz)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
  })
  await expect(page.getByText('Saved locally')).toBeVisible()
  expect(Number(await dial.getAttribute('data-writes'))).toBeLessThanOrEqual(2)
  await page.reload()
  await expect(dial).toHaveValue('146600')
})

test('focus follows the next task when its button replaces the previous one', async ({page}) => {
  await page.goto('./')
  const button = (name: string) => page.getByRole('button', {name})
  await button('Inspect the circuit').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', {name:'12 V power circuit'})).toBeFocused()
  await choose(page, 'Supply', 'After fuse', 'Open fuse')
  await expect(button('Power on')).toBeFocused()
  await choose(page, 'Power on', 'Fit spare')
  await expect(button('Power off')).toBeFocused()
  await choose(page, 'Power off', 'Continue')
  await expect(page.getByRole('heading', {name:'VHF transceiver'})).toBeFocused()
  const dial = page.getByRole('slider', {name:'Tune frequency'})
  await dial.focus()
  await page.keyboard.press('ArrowRight')
  await expect(dial).toBeFocused()
  await dial.fill('146520')
  await choose(page, 'Listen','Skip playback','Log transmission','Skip playback')
  await expect(button('Pack meter')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(button('Ride to Larch')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(button('Inspect the tester')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', {name:'9 V power circuit'})).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(button('Power on')).toBeFocused()
  await choose(page, 'After fuse', 'Load input', 'Broken lead', 'Power on', 'Fit spare', 'Power off', 'Continue')
  await expect(button('Take microphone')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(button('Return to shack')).toBeFocused()
  await page.keyboard.press('Enter')
  await choose(page, 'Connect microphone')
  await expect(dial).toBeFocused()
  await choose(page, 'Skip to next window')
  await dial.fill('146520')
  await choose(page, 'Listen','Skip playback','Millcross, this is Northlight','Skip playback')
  await expect(button('Loud and clear')).toBeFocused()
  await page.keyboard.press('Enter')
  await choose(page,'Skip playback')
  await expect(button('Ask Rowan')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(button('Review contact')).toBeFocused()
})
