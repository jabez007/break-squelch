import { test, expect, type Page } from '@playwright/test'
import { afterWatch } from './signed.ts'
import { saveFile } from './checkpoints.ts'

function button(page:Page,name:string) {
  return page.getByRole('button',{name})
}

async function open(page:Page,sound=false) {
  const take = async (...names:string[])=>{
    for (const name of names) await button(page,name).click({timeout:4000})
  }
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await page.context().setOffline(true)
  await take(sound?'Play with sound':'Play muted','Settings')
  await page.locator('input[type=file]').setInputFiles(await saveFile(afterWatch()))
  await take('Replace progress')
  return take
}

async function photo(page:Page,name:string) {
  if (!process.env.QUARRY_SHOTS) return
  await page.mouse.move(0,0)
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.waitForTimeout(1500)
  await page.screenshot({path:process.env.QUARRY_SHOTS+'/'+name+'.png',fullPage:true})
}

async function reload(page:Page) {
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(button(page,'Stop playback')).toHaveCount(0)
}

async function diagnose(page:Page) {
  const meter = page.getByRole('combobox',{name:'Meter'})
  const points = page.getByLabel('Test points')
  await button(page,'Pencil in R2').press('Enter')
  await expect(button(page,'Disconnect supply')).toBeFocused()
  const drawing = await page.getByRole('img',{name:/Resistors in/}).boundingBox()
  expect(drawing!.height).toBeGreaterThan(75)
  await button(page,'Measure').click()
  await meter.selectOption('Ω')
  await points.selectOption('R1')
  await button(page,'Measure').click()
  await expect(page.locator('.meter output')).toContainText('Isolate')
  await button(page,'Disconnect supply').click()
  await button(page,'Measure').click()
  await points.selectOption('R2')
  await button(page,'Measure').click()
}

async function retest(page:Page,power:string) {
  await page.getByRole('combobox',{name:'Meter'}).selectOption('mA')
  await page.getByLabel('Test points').selectOption('link')
  await button(page,'Connect supply').click()
  await button(page,'Measure').click()
  await page.getByLabel('Total power').fill(power)
  await button(page,'Sign work order').click()
}

test('Quarry to Millcross, a second fault and a live check-in survive offline interruptions',async({page})=>{
  test.setTimeout(60000)
  await page.setViewportSize({width:1320,height:1000})
  const take = await open(page,true)
  await take('Join The Basin','Not yet','Quarry Exchange · Plan','Visit Quarry')
  await expect(page.getByRole('heading',{name:'Quarry Exchange'})).toBeFocused()
  await photo(page,'quarry')
  await take('Talk to Tomas','Have you worked','Talk to Ben','Who fixed','Compare stock tags')
  await expect(page.locator('.tags')).toContainText('Never checked under load')
  await take('Work orders','Take Rowan')
  await diagnose(page)
  await take('Isolate and leave')
  await reload(page)
  await take('Work orders','Open the test box','Resume this order')
  await expect(page.locator('.slip')).toContainText('R2 OL')
  await take('Fit R2','Sign work order')
  await expect(page.locator('.meter output')).toContainText('No powered retest')
  await expect(page.getByRole('img',{name:/inspection tag/})).toHaveCount(0)
  await retest(page,'120')
  await expect(page.getByRole('img',{name:/inspection tag/})).toBeVisible()
  await take('Stay for the next box','Work alongside Ben')
  await diagnose(page)
  await expect(page.locator('.slip')).toContainText('R1 OL')
  await take('Fit R2')
  await expect(page.locator('.meter output')).toContainText('matches the drawing')
  await take('Fit R1')
  await retest(page,'540')
  await expect(page.getByText(/Signed · Day/)).toBeFocused()
  await expect(page.locator('.order')).toContainText('He hands Ben the pencil')
  await photo(page,'method')
  await take('Check return shelf','Collect the test box','Settings')
  const exportFile = page.waitForEvent('download')
  await take('Export save')
  await page.locator('input[type=file]').setInputFiles(await (await exportFile).path())
  await take('Replace progress')
  await reload(page)
  await take('Check return shelf','Find Millcross','Visit Millcross','Speak to Rowan','finally meet')
  await expect(page.getByRole('img',{name:/inspection tag/})).toHaveCount(0)
  await take('Hand Rowan')
  await expect(page.getByRole('img',{name:/inspection tag/})).toBeVisible()
  await expect(page.locator('.speech')).toContainText('Last time I made that walk twice')
  const box = await page.getByRole('img',{name:/inspection tag/}).boundingBox()
  expect(box!.height).toBeGreaterThan(box!.width/2)
  await photo(page,'millcross')
  await take('Return to Northlight','Join The Basin')
  await expect(page.locator('.moment')).toContainText('Rowan signed')
  await take('I’ll take it','Next Riverbend watch')
  await expect(button(page,'Identify Northlight')).toBeDisabled()
  await take('Yield one minute','Identify Northlight')
  await expect(page.locator('.moment')).toContainText('Riverbend, this is Northlight')
  await expect(page.locator('.caption')).toContainText('Riverbend checking in')
  await expect(button(page,'Stop playback')).toBeVisible()
  await reload(page)
  await take('Resume The Basin')
  await expect(page.locator('.caption')).toContainText('Saved recording')
  await take('Turn to Ev')
  await expect(button(page,'Make it two')).toHaveCount(0)
  await expect(page.locator('.caption')).toContainText('Tea?',{timeout:10000})
  await expect(button(page,'Replay recording')).toBeVisible()
  const scene = await page.locator('.world').boundingBox()
  expect(scene!.width).toBeGreaterThan(800)
  await photo(page,'tea')
  await take('Make it two','Back to Northlight')
  await reload(page)
  await expect(page.locator('.station-bar')).toContainText('Technician story complete')
  await take('Logbook')
  await expect(page.getByRole('dialog')).toContainText('Northlight checked in with Nia')
  await take('Close','Speak to Ev')
  await expect(page.locator('.station-bar')).toContainText('second cup')
  await take('Basin map','Revisit Millcross','Speak to Rowan')
  await expect(button(page,'Hand Rowan')).toHaveCount(0)
  await expect(page.getByRole('img',{name:/inspection tag/})).toBeVisible()
})

test.describe('Narrow screen',()=>{
  test.use({viewport:{width:375,height:812},hasTouch:true,reducedMotion:'reduce'})
  test('listen, leave, resume and pick up an unfinished order after the ending',async({page})=>{
    const take = await open(page)
    await take('Join The Basin','Let’s listen','Alder output','Next Riverbend watch')
    await expect(button(page,'Listen to the handoff')).toBeDisabled()
    await take('Riverbend 146','Listen to the handoff')
    await expect(page.locator('.moment')).toContainText('Landing crew')
    await take('Turn to Ev')
    await expect(button(page,'I want to listen')).toHaveCount(0)
    await take('Stop playback','I want to listen','Back to Northlight','Basin map','Visit Quarry')
    await take('Logbook')
    await expect(page.getByRole('dialog')).toContainText('Heard Nia and the landing crew')
    await take('Close')
    await button(page,'Work orders').tap()
    await take('Take Rowan','Pencil in R1','Ask Tomas','Isolate and leave','Plan the road home','Visit Millcross','Speak to Rowan','finally meet','Report the unfinished')
    await expect(page.locator('.speech')).toContainText('until it gets here')
    await take('Plan next trip','Revisit Quarry','Work orders','Open the test box','Resume this order')
    await expect(page.locator('.order')).toContainText('Guided repair')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await take('Free lab','Back to')
    await expect(page.getByRole('heading',{name:'Quarry Exchange'})).toBeVisible()
  })
})

test('checkpoint links leave the closing scene and preserve the pending round',async({page})=>{
  const take = await open(page)
  await take('Join The Basin','Let’s listen')
  for (const link of ['Practice supply','Radio and traffic','Archive instruments']) {
    await take('Settings','Technician checkpoint',link)
    if (link==='Archive instruments') await take('Back to station')
    else {
      await expect(page.getByRole('heading',{name:link==='Practice supply'?'Practice supply':'VHF station'})).toBeVisible()
      await take('Look around')
    }
    await take('Resume The Basin')
    await expect(button(page,'Take the mic')).toBeVisible()
  }
})

test('the service meter fits a 320 pixel screen',async({page})=>{
  await page.setViewportSize({width:320,height:720})
  const take = await open(page)
  await take('Quarry Exchange · Plan','Visit Quarry','Work orders','Take Rowan','Pencil in R2')
  await expect(page.locator('.meter')).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('evening light follows the workshop clock and leaving by map isolates the box',async({page})=>{
  const game = afterWatch()
  game.region.minute = 1440+19*60+50
  await page.goto('./')
  await button(page,'Play muted').click()
  await button(page,'Settings').click()
  await page.locator('input[type=file]').setInputFiles(await saveFile(game))
  for (const label of ['Replace progress','Quarry Exchange · Plan','Visit Quarry']) await button(page,label).click()
  await expect(page.locator('.counter')).not.toContainText('Sunlight')
  await expect(page.locator('.painting img')).not.toHaveCSS('filter','none')
  for (const label of ['Work orders','Take Rowan','Pencil in R2','Basin map','Visit Millcross','Speak to Rowan','finally meet']) await button(page,label).click()
  await expect(button(page,'Report the unfinished')).toBeVisible()
})
