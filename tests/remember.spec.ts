import { expect, test, type Page } from '@playwright/test'
import { pendingReceipt, complete, saveFile, afterEchoes } from './checkpoints.ts'
import { dispatch } from '../src/traffic.ts'
import { settle, type VisitAction } from '../src/neighbors.ts'

async function open(page:Page,delivery=false) {
  const g = pendingReceipt()
  const trip:VisitAction[] = ['Millcross','hello','tags','tally','propose','remember','Riverbend','hello','book',
    'Millcross','wait-cart','load','Riverbend','receipt','Northlight']
  const r = complete(g.region)
  const region = dispatch(delivery ? trip.reduce(settle,r) : r,'shack')
  await page.goto('./')
  await expect(page.getByText('Offline ready')).toBeVisible()
  await page.context().setOffline(true)
  const button = (name:string)=>page.getByRole('button',{name})
  const go = async (...names:string[])=>{
    for (const name of names) await button(name).click()
  }
  await go(delivery ? 'Play with sound' : 'Play muted','Settings')
  await page.locator('input[type=file]').setInputFiles(await saveFile({...g,region}))
  await go('Replace progress','Talk to Ev','Ride to Bellweather')
  return {button,go}
}

test('Bellweather hears the Millcross lead only after the visit. The archive reading has no live repeat.',async({page})=>{
  const {button,go} = await open(page,true)
  await button('Rowan remembers').press('Enter')
  await expect(page.getByRole('region',{name:'Bellweather reception'})).toBeFocused()
  await go('Public request index','Read Quarry','Tell Imani')
  await expect(page.locator('.counter')).toContainText('Riverbend signed for four')
  await expect(page.locator('.counter')).toContainText('matching number')
  await go('Mark the request refused')
  await expect(page.locator('.counter')).toContainText('blank space')
  await go('File request','Open blue case','Use archive receiver','Measure levels')
  await page.getByLabel('Data rate').selectOption('1200')
  await go('Decode packet')
  await expect(page.locator('main')).not.toContainText('Bulletin 47')
  await go('Move pickup away','Measure levels','Decode packet')
  const tape = page.getByRole('region',{name:/Bulletin 47 · Imani/})
  await expect(tape).toContainText('forty-seven')
  await expect(tape).not.toContainText('Continue coordination')
  await expect(tape).toContainText('receive only')
  await expect(button('Request repeat')).toHaveCount(0)
  await tape.getByRole('button',{name:'Stop playback'}).click()
  await expect(tape).toContainText('Continue coordination […]')
  await expect(tape).not.toContainText('Next bulletin pending')
  await go('Log as live contact','Investigation journal')
  await expect(page.locator('.journal')).not.toContainText('D+11')
  await go('Packet bench','File as archive','Did another bulletin')
  await expect(page.locator('main')).toContainText('never reached this archive')
  await go('Inspect carbon copy','Investigation journal')
  await page.getByLabel('First record').selectOption('clue.e07')
  await page.getByLabel('Second record').selectOption('copy.e07')
  await go('Two copies')
  await expect(page.getByRole('status').filter({hasText:'harder to lose'})).toBeFocused()
  await page.getByLabel('Second record').selectOption('clue.e06')
  await go('Keep this link open')
  await expect(page.getByRole('status').filter({hasText:'Question saved'})).toBeFocused()
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await expect(button('Stop playback')).toHaveCount(0)
  await go('Investigation journal')
  const journal = page.locator('.journal')
  await expect(journal).toContainText('Open question')
  await expect(journal).toContainText('count one source')
  await expect(journal).toContainText('D+11 to D+24')
  await expect(journal).not.toContainText('Month 2')
  await go('Return to Northlight','Reopen investigation','Ride to Bellweather')
  await expect(button('Stop playback')).toHaveCount(0)
  await expect(page.locator('.counter')).toContainText('strip of paper')
})

test.describe('A notebook on a phone',()=>{
  test.use({viewport:{width:375,height:840},hasTouch:true,reducedMotion:'reduce'})
  test('pending traffic, an authorized copy and a postponed conversation with Ev survive offline',async({page})=>{
    const {button,go} = await open(page)
    await expect(button('Rowan remembers')).toHaveCount(0)
    await button('Why did the network').tap()
    await go('Compare the seed','Read Quarry')
    await expect(page.locator('.counter')).toContainText('Delivery unverified')
    await go('File request','Browse public','Match the green','Return to Northlight','The Blank Column')
    await go('Sit beside Ev','There are still gaps','Leave this for another time','Put the public')
    await expect(page.getByText('Saved locally')).toBeVisible()
    await page.reload()
    await expect(page.locator('main')).toContainText('Copy on the bench')
    await go('Investigation journal')
    await expect(page.locator('.journal')).not.toContainText('E09')
    await go('Ev’s desk','Resume the conversation','Full of things','Accept the open log','Ask about the relay')
    await button('Would another route').tap()
    await expect(page.locator('.column')).toContainText('can’t go back')
    await page.locator('.column summary').tap()
    await go('Note the shared call','Prepare the next round','Pencil in the verified route')
    await expect(page.locator('.column')).toContainText('Try simplex from Northlight')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375)
    await go('Back to station','Reopen investigation','Investigation journal')
    await expect(page.locator('.journal')).toContainText('Ev and Quarry exchanged reports')
    await expect(page.locator('.journal')).toContainText('We don’t know what happened')
    await expect(page.locator('.journal')).not.toContainText('Player conclusion')
  })
})

for (const morning of [true,false]) {
  test('Ev previews a configured FM channel with the rig left in AM at '+(morning?'dawn':'night'), async ({page})=>{
    const game = afterEchoes()
    const rig = {...game.region.rig,mode:'AM' as const,squelch:9}
    const region = dispatch({...game.region,direct:null,rig},morning?'rest':'shack')
    await page.goto('./')
    const button = (name:string)=>page.getByRole('button',{name})
    await button('Play muted').click()
    await button('Settings').click()
    await page.locator('input[type=file]').setInputFiles(await saveFile({...game,region}))
    for (const action of ['Replace progress','The Blank Column','Sit beside Ev','There are still gaps','Ask about the relay','Prepare the next round']) {
      await button(action).click()
    }
    const desk = page.locator('.column')
    await expect(desk).toContainText(morning?'Riverbend is monitoring simplex only':'Alder · looks usable')
    await expect(desk).toContainText('Simplex · looks usable')
    await button('Mark fallback test pending').click()
    await button('Back to station').click()
    await expect(page.locator('.handover')).toContainText(morning?'simplex only':'00:00 local')
    await button('The Blank Column').click()
    await expect(button('Prepare the next round')).toBeVisible()
  })
}
