import { test, expect, type Page } from '@playwright/test'
import { firstContact, saveFile } from './checkpoints.ts'

function button(page:Page, name:string) {
  return page.getByRole('button',{name})
}

async function arrive(page:Page) {
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await page.context().setOffline(true)
  await button(page,'Play muted').press('Enter')
  await button(page,'Settings').press('Enter')
  await page.locator('input[type=file]').setInputFiles(await saveFile(firstContact()))
  await button(page,'Replace progress').press('Enter')
  await button(page,'The Regional Network').press('Enter')
  await expect(page.locator('.world')).toContainText('20:00 local')
}

test('offline keyboard journey keeps the operator’s settings and logs only a real contact',async ({page})=>{
  await arrive(page)
  const press = async (...names:string[])=>{
    for (const name of names) await button(page,name).press('Enter')
  }
  const escape = () => page.keyboard.press('Escape')
  await page.keyboard.press('Tab')
  await expect(button(page,'List actions')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(button(page,'Use workbench')).toBeFocused()
  await page.keyboard.press('Enter')
  await escape()
  await expect(button(page,'Use workbench')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await press('Make call')
  await expect(page.getByText(/Below the receiver threshold/).first()).toBeVisible()
  await escape()
  await expect(button(page,'Use transceiver')).toBeFocused()
  await expect(page.locator('.world')).toContainText('20:00 local')
  await press('Basin map')
  await escape()
  await expect(button(page,'Basin map')).toBeFocused()
  await press('Basin map','Depart for Alder')
  await escape()
  await expect(page.locator('.trail')).toHaveCount(0)
  await expect(page.locator('.world')).toContainText('20:30 local')
  await press('Read service plate','Use relay cabinet','Coil out','Negative','Open return','Power on','Fit spare')
  await escape()
  await expect(button(page,'Use relay cabinet')).toBeFocused()
  await expect(page.locator('.cabinet')).not.toHaveClass(/energized/)
  await expect(page.locator('.station-bar')).toContainText('switched off')
  await press('Use relay cabinet','Power off')
  await escape()
  await expect(page.locator('.cabinet')).toHaveClass(/energized/)
  await press('Use portable rig','Alder output','Make call')
  await expect(page.getByText(/misses the repeater input/).first()).toBeVisible()
  await page.getByLabel('TX offset').press('ArrowDown')
  await page.getByLabel('Access tone').press('End')
  await press('Make call')
  await expect(page.getByText(/We copy you through Alder/)).toBeVisible()
  await escape()
  await expect(button(page,'Use portable rig')).toBeFocused()
  await press('Downhill trail')
  const slip = page.locator('.contact-slip')
  await expect(slip).toContainText('20:30 local')
  await expect(page.locator('.world')).toContainText('21:00 local')
  await press('Use transceiver')
  await expect(page.getByRole('combobox',{name:'Access tone',exact:true})).toHaveValue('100')
  await escape()
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(slip).toHaveCount(1)
  await expect(page.locator('.world')).toContainText('21:00 local')
})

test('the radio stays on the dial after resizing and fast travel charges one leg',async ({page})=>{
  await arrive(page)
  for (const width of [1280,961,1520]) {
    await page.setViewportSize({width,height:820})
    const image = (await page.locator('.painting img').boundingBox())!
    const point = (await button(page,'Use transceiver').boundingBox())!
    expect((point.x+point.width/2-image.x)/image.width).toBeCloseTo(.39,2)
    expect((point.y+point.height/2-image.y)/image.height).toBeCloseTo(.68,2)
  }
  await button(page,'Basin map').click()
  await button(page,'Depart for Alder').dblclick()
  await expect(page.locator('.world')).toContainText('20:30 local')
  await button(page,'Downhill trail').dblclick()
  await expect(page.locator('.world')).toContainText('21:00 local')
  await expect(page.locator('.contact-slip')).toHaveCount(0)
})

test.describe('portrait and landscape',()=>{
  test.use({hasTouch:true,reducedMotion:'reduce'})
  for (const width of [320,360]) test('touch controls at '+width+' px',async ({page})=>{
    await page.setViewportSize({width,height:740})
    await arrive(page)
    async function tap(...names:string[]) {
      for (const name of names) {
        const target = button(page,name)
        await expect(target).toBeVisible()
        expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        await target.tap()
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
      }
    }
    const markers = page.locator('.markers span')
    const bench = (await markers.nth(0).boundingBox())!
    const board = (await markers.nth(8).boundingBox())!
    expect(Math.hypot(bench.x-board.x,bench.y-board.y)).toBeGreaterThanOrEqual(bench.width)
    await tap('Use transceiver','Alder output','Make call','Look around','Basin map','Pack bench meter','Depart for Alder')
    await expect(page.locator('.trail')).toHaveCount(0)
    await tap('Use relay cabinet','Coil out')
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await expect(button(page,'Coil out')).toContainText('12 V')
    await tap('Negative','Open return','Power on','Fit spare','Power off','Look around')
    await page.setViewportSize({width:740,height:width})
    await tap('Use portable rig')
    await expect(page.getByLabel('TX offset')).toHaveValue('0')
    await tap('Look around','Downhill trail')
    await expect(page.locator('.world')).toContainText('21:00 local')
    await expect(page.locator('.contact-slip')).toHaveCount(0)
  })
})

test('hiding the scene pauses the same mixer across repeated approaches',async ({page})=>{
  await page.addInitScript(()=>{
    const contexts:AudioContext[] = []
    window.AudioContext = class extends AudioContext {
      constructor(options?:AudioContextOptions) {
        super(options)
        contexts.push(this)
      }
    }
    Object.defineProperty(window,'mixerStates',{get:()=>contexts.map(c=>c.state)})
  })
  await arrive(page)
  await button(page,'Enable sound').click()
  const states = () => page.evaluate(()=>Reflect.get(window,'mixerStates'))
  const hide = (hidden:boolean)=>page.evaluate(value=>{
    Object.defineProperty(document,'hidden',{value,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
  },hidden)
  for (let i=0;i<3;i++) {
    await button(page,'Use transceiver').click()
    await button(page,'Hiss').click()
    await hide(true)
    await expect(page.locator('.world')).toHaveClass(/paused/)
    await expect.poll(states).toEqual(['suspended'])
    await hide(false)
    await expect.poll(states).toEqual(['running'])
    await page.keyboard.press('Escape')
    await expect(button(page,'Use transceiver')).toBeFocused()
    await expect(page.locator('.world')).toContainText('20:00 local')
  }
})
