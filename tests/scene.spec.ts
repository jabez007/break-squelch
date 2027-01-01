import { test, expect, type Page } from '@playwright/test'
import { firstContact, fix, saveFile } from './checkpoints.ts'
import { newGame, play } from '../src/game.ts'

function button(page:Page,name:string) {
  return page.getByRole('button',{name,exact:true})
}

test('on a phone the operator can close an instrument, list objects and resume at the same probe',async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('./')
  await button(page,'Play muted').click()
  await expect(button(page,'Use workbench')).toBeFocused()
  await expect(page.locator('.suggested')).toHaveText('Use workbench')
  await expect(page.locator('.suggested')).toBeVisible()
  await page.reload()
  await expect(button(page,'Use workbench')).toBeVisible()
  await expect(button(page,'Play muted')).toHaveCount(0)
  await button(page,'Use workbench').click()
  await page.getByRole('button',{name:'Supply'}).click()
  await page.getByRole('button',{name:/Back to Northlight/}).click()
  await expect(button(page,'Use workbench')).toBeFocused()
  await button(page,'List actions').click()
  await button(page,'Use workbench').press('Enter')
  await expect(page.getByRole('heading',{name:'12 V power circuit'})).toBeFocused()
  await expect(page.getByRole('button',{name:'Supply'})).toContainText('12 V')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
})

test('offline audio replays a logged contact without adding testimony or changing the save',async ({page}) => {
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await button(page,'Play with sound').click()
  await expect(button(page,'Use workbench')).toBeFocused()
  await button(page,'Settings').click()
  await page.getByLabel('Ambience').fill('17')
  await page.locator('input[type=file]').setInputFiles(await saveFile(firstContact()))
  await page.getByRole('button',{name:'Replace progress'}).click()
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.context().setOffline(true)
  await page.reload()
  await button(page,'Settings').click()
  await expect(page.getByLabel('Ambience')).toHaveValue('17')
  await expect(button(page,'Master mute')).toHaveAttribute('aria-pressed','false')
  await button(page,'Close').click()
  const save = () => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>(resolve => {
      const req = indexedDB.open('break-squelch')
      req.onsuccess = () => resolve(req.result)
    })
    const request = db.transaction('saves').objectStore('saves').get('current')
    db.close()
    return new Promise<string>(resolve => { request.onsuccess = () => resolve(request.result) })
  })
  const before = await save()
  await button(page,'Logbook').click()
  await button(page,'Replay Rowan’s reply').click()
  await expect(page.getByRole('dialog')).toContainText('Both hands were shaking',{timeout:8000})
  await expect(page.getByText(/Voice unavailable/)).toHaveCount(0)
  await button(page,'Skip playback').press('Escape')
  await button(page,'Logbook').click()
  await expect(page.getByRole('dialog')).not.toContainText('Witness account')
  expect(await save()).toBe(before)
})

test('missing art and bad settings still leave the text actions playable',async ({page}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('break-squelch.sound')) localStorage.setItem('break-squelch.sound','{')
  })
  await page.route('**/shack-*.png',route => route.abort())
  await page.goto('./')
  await expect(page.getByText(/Illustration unavailable/)).toBeVisible()
  await button(page,'Play muted').click()
  await expect(button(page,'Use workbench')).toBeFocused()
  await page.reload()
  await expect(button(page,'Use workbench')).toBeVisible()
  await expect(button(page,'Play muted')).toHaveCount(0)
  await button(page,'Use workbench').click()
  await expect(page.getByText('DC voltmeter')).toBeVisible()
})

test('receiver hiss returns after skipping and finishing a call, and follows master mute',async ({page}) => {
  // Observe the live gain feeding the receiver bandpass without replacing the audio graph.
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = new Proxy(connect,{
      apply(target,node,args) {
        const filter = args[0]
        if (node instanceof GainNode && filter instanceof BiquadFilterNode && filter.type === 'bandpass') {
          Object.defineProperty(window,'receiverLevel',{get:() => node.gain.value})
        }
        return Reflect.apply(target,node,args)
      },
    })
  })
  await page.goto('./')
  await button(page,'Play with sound').click()
  await expect(button(page,'Use workbench')).toBeFocused()
  await button(page,'Settings').click()
  await page.locator('input[type=file]').setInputFiles(await saveFile(fix.reduce(play,newGame())))
  await page.getByRole('button',{name:'Replace progress'}).click()
  await page.getByLabel('Tune frequency').fill('146520')
  const level = () => page.evaluate(() => Reflect.get(window,'receiverLevel') as number)
  const hiss = button(page,'Hiss')
  await hiss.click()
  await expect.poll(level).toBeCloseTo(.13/9,3)
  for (const skip of [true,false]) {
    await button(page,'Listen').click()
    const playback = page.getByRole('dialog',{name:'First Contact playback'})
    await expect(playback).toBeVisible()
    await expect.poll(level).toBeGreaterThan(.02)
    if (skip) await button(page,'Skip playback').click()
    else {
      // Rowan holds the key through both phrases. Static belongs only at the start.
      await expect(playback).toContainText("We're here",{timeout:5000})
      const next = await playback.locator('[aria-live] p').evaluate(p => new Promise(resolve => {
        const observer = new MutationObserver(() => {
          observer.disconnect()
          resolve(p.textContent)
        })
        observer.observe(p,{childList:true,subtree:true,characterData:true})
      }))
      expect(next).toContain("I'll listen again")
    }
    await expect(playback).toHaveCount(0,{timeout:13000})
    await expect(hiss).toHaveAttribute('aria-pressed','true')
    await expect.poll(level).toBeCloseTo(.13/9,3)
  }
  await button(page,'Mute sound').click()
  await expect(hiss).toBeDisabled()
  await expect(hiss).toHaveAttribute('aria-pressed','false')
  await button(page,'Enable sound').click()
  await expect(hiss).toHaveAttribute('aria-pressed','true')
})

test('starting muted disables receiver hiss until sound is enabled',async ({page}) => {
  await page.goto('./')
  await button(page,'Play muted').click()
  for (const name of ['Inspect the circuit','Supply','After fuse','Open fuse','Power on','Fit spare','Power off','Continue']) {
    await page.getByRole('button',{name}).click()
  }
  await expect(button(page,'Hiss')).toBeDisabled()
  await expect(button(page,'Hiss')).toHaveAttribute('aria-pressed','false')
})

test('the same painting stays behind the bench and Escape restores the object list',async ({page})=>{
  await page.goto('./')
  await button(page,'Play muted').click()
  const image = await page.locator('.painting img').elementHandle()
  await button(page,'List actions').press('Enter')
  await button(page,'Use workbench').press('Enter')
  await page.getByRole('button',{name:'Supply'}).press('Enter')
  await page.keyboard.press('Escape')
  await expect(button(page,'Use workbench')).toBeFocused()
  await expect(button(page,'Show hotspots')).toBeVisible()
  expect(await image?.evaluate(img=>img.isConnected)).toBe(true)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button',{name:'Supply'})).toContainText('12 V')
})
