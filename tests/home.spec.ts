import { test, expect, type Page } from '@playwright/test'
import { afterWatch } from './signed.ts'
import { nextMorning } from '../src/home.ts'
import { dispatch } from '../src/traffic.ts'
import { afterEchoes, firstContact, saveFile } from './checkpoints.ts'

async function click(page:Page,...names:string[]) {
  for (const name of names) await page.getByRole('button',{name}).click()
}
async function photo(page:Page,name:string) {
  if (!process.env.NORTHLIGHT_SHOTS) return
  await page.mouse.move(0,0)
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
  test('a trip to Larch keeps the watch open for a guided handover with audio',async ({page})=>{
    await page.goto('./')
    await expect(page.getByText('Offline ready')).toBeVisible()
    await page.context().setOffline(true)
    await click(page,'Play with sound','Settings')
    await page.locator('input[type=file]').setInputFiles(await saveFile(afterEchoes()))
    await click(page,'Replace progress','Look around','Basin map','Revisit Larch Depot')
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await page.getByRole('button',{name:'Tool case'}).tap()
    await expect(page.locator('.station-bar')).toContainText('replacement lead')
    await click(page,'Settings','Technician checkpoint')
    await expect(page.getByRole('dialog')).toContainText('Return to Northlight first')
    await expect(page.getByRole('button',{name:'Practice supply'})).toHaveCount(0)
    await click(page,'Close','Trail to Northlight','Speak to Ev','Ask Ev for a guided safety check')
    for (const label of ['Disconnect','Remove the bypass','Use the surveyed','Close the public']) await page.getByLabel(label).check()
    await page.getByLabel('Expected current').selectOption('2')
    await page.getByLabel('Transmit per').selectOption('2')
    await click(page,'Check station plan')
    await expect(page.locator('.watch .entry').first()).toContainText('Guided')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })
  test('defer a round, edit the log and resume without replay',async ({page})=>{
    await page.goto('./')
    await expect(page.getByText('Offline ready')).toBeVisible()
    await page.context().setOffline(true)
    await click(page,'Play muted','Settings')
    await page.locator('input[type=file]').setInputFiles(await saveFile(firstContact()))
    await click(page,'Replace progress')
    await morning(page)
    await click(page,'Work board')
    const defer = page.getByRole('button',{name:'Defer to Day 4'})
    await expect(defer).toHaveCSS('color','rgb(255, 240, 205)')
    await defer.click()
    await expect(page.getByRole('dialog')).toContainText('Day 4 · 07:20')
    await page.getByLabel('Nickname').fill('Spruce')
    await click(page,'Sign your page')
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button',{name:'Stop playback'})).toHaveCount(0)
    await expect(page.locator('.station-bar')).toContainText('Spruce')
    await expect(page.locator('.station-bar')).toContainText('Day 4')
    await click(page,'Work board','Wait for check-in')
    await expect(page.getByRole('button',{name:'Take the mic'})).toBeFocused()
    await click(page,'Close board')
    await expect(page.locator('.world')).toContainText('Day 4 · 07:20')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await photo(page,'mobile')
  })
})

test('a new operator returns for a morning round, takes the watch and resumes at home offline',async ({page,context})=>{
  test.setTimeout(100_000)
  page.setDefaultTimeout(18000)
  const errors:string[] = []
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewportSize({width:1440,height:960})
  const take = (...names:string[])=>click(page,...names)
  const set = (name:string,value:string)=>page.getByRole('combobox',{name}).selectOption(value)
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await context.setOffline(true)
  await take('Play with sound','Inspect the circuit','Supply','After fuse','Open fuse','Power on','Fit spare','Power off','Continue')
  const dial = page.getByRole('slider',{name:'Tune frequency'})
  await dial.fill('146520')
  await take('Listen','Skip playback','Log transmission','Skip playback','Pack meter','Ride to Larch','Inspect the tester',
    'After fuse','Load input','Broken lead','Power on','Fit spare','Power off','Continue',
    'Take microphone','Return to shack','Connect microphone','Skip to next window')
  await dial.fill('146520')
  await take('Listen','Skip playback','Millcross, this is Northlight','Skip playback','Loud and clear','Skip playback')
  await morning(page)
  await photo(page,'morning')
  await take('Use transceiver','Riverbend 146','Next watch','Make call','Stronger signal')
  await set('Antenna','vertical')
  await set('TX power','5')
  await take('Look around','Basin map','Pack bench meter','Depart for Alder Ridge')
  await expect(page.getByText(/Your bench meter/)).toBeVisible()
  await take('Use relay cabinet','Coil out','Negative','Open return','Power on','Fit spare','Power off','Radio','Alder output')
  await set('TX offset','-600')
  await set('Access tone','100')
  await take('Make call','Return to Northlight','Traffic desk','Seed exchange','Accept request')
  async function send(channel:string,shift:string) {
    await set('Desk channel',channel)
    await page.locator('.desk-controls').getByLabel('TX offset').selectOption(shift)
    await take('Next watch · Day')
  }
  await send('146520','0')
  await take('Receive message','Stop playback')
  const copy = page.getByRole('textbox',{name:'Copy message'})
  await copy.fill('OFFER SIX SEED BAGS AT LANDING')
  await take('Record copy')
  await send('146940','-600')
  await take('Listen on desk channel','Call and relay','Request acknowledgment','Request repeat')
  await copy.fill('SEND FOUR KEEP TWO FOR MILL')
  await take('Record copy')
  await send('146520','0')
  await take('Listen on desk channel','Call and relay','Request acknowledgment','Talk to Ev','Read Ev','Ride to Bellweather','Read ledger',
    'Open blue case','Use archive receiver','Measure levels','Battery power','Measure levels')
  await set('Data rate','1200')
  await take('Decode packet','File as archive','Inspect carbon copy','Investigation journal')
  for (const [claim,a,b] of [['storm','clue.e07','clue.e09'],['recovery','clue.e06','clue.e08']]) {
    await set('Working claim',claim)
    await set('First record',a)
    await set('Second record',b)
    await take('Compare sources')
  }
  await take('Satellite trainer','Advance one minute')
  await set('Downlink tuning','436510')
  await take('Copy beacon')
  for (let i=0;i<6;i++) await take('Advance one minute')
  await set('Downlink tuning','436490')
  await take('Copy beacon','Return to Northlight','Speak to Ev')
  await expect(page.getByText(/The Chair Beside/)).toBeVisible()
  await take('Standing Watch')
  for (const label of ['Disconnect','Remove the bypass','Use the surveyed','Close the public']) await page.getByLabel(label).check()
  await set('Expected current','2')
  await set('Transmit per','2')
  await take('Check station plan','Installed system','Dummy load at bridge','Same','Dummy load beyond','Replace feeder','Installed system',
    'Riverbend 146','Next Riverbend','Listen on channel','Yield one minute','Listen on channel','Include Northlight','Check in with net','Request repeat')
  await page.getByLabel('Priority copy').fill('HOLD CARTS AT NORTH LANDING')
  await take('Record priority','Read back and accept','Millcross 146','Next Millcross','Listen on channel',
    'Include Northlight','Open the local net','Direct Millcross','Relay the priority','Request a readback',
    'Recognize Millcross','Riverbend 146','Next Riverbend','Yield one minute','Listen on channel',
    'Report delivery','Include Northlight','Identify and close','File · Day 2 · 11:23')
  await expect(page.getByRole('heading',{name:'Watch complete'})).toBeVisible()
  await take('Back to station','Rest until Day 3')
  await expect(page.locator('.station-bar')).toContainText('The Morning After')
  await photo(page,'after')
  await take('Your operating log')
  await expect(page.getByRole('dialog')).toContainText('Signed at Northlight')
  await take('Close')
  await expect(page.locator('.station-bar')).not.toContainText('The Morning After')
  await take('Join The Basin','Let’s listen','Riverbend 146','Next Riverbend watch','Listen to the handoff',
    'Turn to Ev','What’s on the board for tomorrow','Back to Northlight')
  await expect(page.locator('.station-bar')).toContainText('Technician story complete')
  await take('Operator’s toolkit','Quarry · Restore the load bank')
  await set('Probe points','R2')
  await set('Meter function','Ω')
  await take('Disconnect supply','Measure','Replace R2','Connect supply')
  await set('Meter function','mA')
  await set('Probe points','link')
  await take('Measure')
  await page.getByLabel('Total power').fill('120')
  await take('File repair','Back to station')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.close()
  const resume = await context.newPage()
  await resume.goto('./')
  await expect(resume.locator('.station-bar')).toContainText('Quarry test notes')
  await expect(resume.locator('.station-bar')).toContainText('Pine')
  await expect(resume.getByRole('button',{name:'Stop playback'})).toHaveCount(0)
  expect(errors).toEqual([])
})

async function firstMorning(page:Page) {
  await page.goto('./')
  await click(page,'Play muted','Settings')
  await page.locator('input[type=file]').setInputFiles(await saveFile(firstContact()))
  await click(page,'Replace progress','Rest at Northlight')
}

test('the map forecasts a possible call without inventing a reply',async({page})=>{
  await firstMorning(page)
  await click(page,'Basin map')
  const path = page.getByRole('dialog').locator('details').first()
  await path.locator('summary').click()
  await expect(path).toContainText('A direct call should get through')
  await expect(path).not.toContainText('replies')
})

test('packing the meter focuses the map confirmation',async({page})=>{
  await firstMorning(page)
  await click(page,'Basin map')
  await page.getByRole('button',{name:'Pack bench meter'}).press('Enter')
  await expect(page.getByText('Bench meter packed.')).toBeFocused()
})

test('a double click postpones just one morning and the change is reversible',async({page})=>{
  await firstMorning(page)
  await click(page,'Work board')
  const defer = page.getByRole('button',{name:'Defer to Day 3'})
  const mic = page.getByRole('button',{name:'Take the mic'})
  const before = await mic.boundingBox()
  await defer.dblclick()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await mic.boundingBox()).toEqual(before)
  await expect(defer).toBeDisabled()
  await click(page,'Keep today')
  await expect(page.getByRole('dialog')).toContainText('Listening now')
  await click(page,'Defer to Day 3','Take the mic','Millcross 146','Make call')
  await expect(page.getByText(/Good to hear you early/)).toBeVisible()
})

test('shack controls stay separate at the tablet breakpoint',async({page})=>{
  await firstMorning(page)
  for (const width of [701,740,768,769]) {
    await page.setViewportSize({width,height:900})
    const box = (name:string)=>page.getByRole('button',{name,exact:true}).boundingBox()
    const a = (await box('Use workbench'))!
    const b = (await box('Work board'))!
    expect(a.y+a.height<=b.y || a.x+a.width<=b.x).toBe(true)
    await expect(page.getByRole('status').getByRole('button',{name:/View schedule/})).toHaveCount(0)
  }
})

test('Enter moves focus from Defer to the option to keep the call',async({page})=>{
  await firstMorning(page)
  await click(page,'Work board')
  await page.getByRole('button',{name:'Defer to Day 3'}).press('Enter')
  const keep = page.getByRole('button',{name:'Keep today'})
  await expect(keep).toBeFocused()
  await keep.press('Enter')
  await expect(page.getByRole('button',{name:'Take the mic'})).toBeFocused()
})

test('the checkpoint at home before Bellweather explains when practice opens',async({page})=>{
  await firstMorning(page)
  await click(page,'Settings','Technician checkpoint')
  await expect(page.getByRole('dialog')).toContainText('after Bellweather')
  await expect(page.getByRole('dialog')).not.toContainText('Return to Northlight')
})

for (const entry of ['Logbook','Read your signed log']) {
  test(entry+' records the morning review once it is due',async({page})=>{
    const game = afterWatch()
    await page.goto('./')
    await click(page,'Play muted','Settings')
    await page.locator('input[type=file]').setInputFiles(await saveFile({...game,region:dispatch(game.region,'rest')}))
    await click(page,'Replace progress')
    await expect(page.locator('.station-bar')).toContainText('The Morning After')
    if (entry==='Logbook') await click(page,'Speak to Ev')
    else await click(page,'Use transceiver')
    await click(page,entry)
    await expect(page.getByRole('dialog')).toContainText('Signed at Northlight')
    await click(page,'Close')
    if (entry!=='Logbook') await click(page,'Look around')
    await expect(page.locator('.station-bar')).not.toContainText('The Morning After')
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await expect(page.locator('.station-bar')).toBeVisible()
    await expect(page.locator('.station-bar')).not.toContainText('The Morning After')
  })
}

for (const route of ['radio','Alder Ridge','work board']) {
  test('opening the log via '+route+' before seeing Ev keeps The Morning After pending',async({page})=>{
    const game = afterWatch()
    const due = nextMorning(game.region.minute)
    const region = {...game.region,view:'shack' as const,minute:due-30}
    await page.goto('./')
    await click(page,'Play muted','Settings')
    await page.locator('input[type=file]').setInputFiles(await saveFile({...game,region}))
    await click(page,'Replace progress')
    await expect(page.locator('.station-bar')).toContainText('Your signed log')
    if (route==='Alder Ridge') {
      await click(page,'Ride to Alder Ridge','Logbook')
    } else {
      if (route==='radio') await click(page,'Use transceiver','Millcross 146','Next watch · 07:20')
      else await click(page,'Work board','Wait for check-in','Take the mic')
      await click(page,'Read your signed log')
    }
    await expect(page.getByRole('dialog')).toContainText('Signed at Northlight')
    await click(page,'Close',route==='Alder Ridge' ? 'Return to Northlight' : 'Look around')
    await expect(page.locator('.station-bar')).toContainText('The Morning After')
    await click(page,'Logbook','Close')
    await expect(page.locator('.station-bar')).not.toContainText('The Morning After')
  })
}
