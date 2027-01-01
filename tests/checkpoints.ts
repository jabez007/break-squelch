import { journey, type Step } from '../src/echoes.ts'
import { newGame, play, type Command, type Game } from '../src/game.ts'
import { startRegion, type Region } from '../src/region.ts'
import { dispatch, type Operation } from '../src/traffic.ts'
import { encode } from '../src/save.ts'

export const fix: Command[] = ['start', {bench: 0}, {bench: 1}, {bench:'Fuse'}, {bench:'power'}, {bench:'fit'}, {bench:'power'}, 'continue']
export const discover: Command[] = [{khz:146520}, 'listen', 'log']
export const salvage: Command[] = ['pack','travel','test', {bench:1}, {bench:2}, {bench:'Lead'}, {bench:'power'}, {bench:'fit'}, {bench:'power'}, 'continue','take','return']
export const reply: Command[] = ['connect', 'wait', {khz:146520}, 'listen', 'identify', 'report']
export const route = [...fix, ...discover, ...salvage, ...reply]

export function firstContact() {
  return route.reduce(play,newGame())
}

const relay = {tune:{khz:146940,offset:-600,tone:100}} as const

export function regional() {
  const game = firstContact()
  const steps:Operation[] = [
    'call',{predict:'stronger'},{tune:{antenna:'vertical',watts:5}},'call',
    'travel',{probe:2},{probe:3},{diagnose:'Return'},'power','fit','power','radio',relay,'call','travel',
  ]
  return {...game,region:steps.reduce(dispatch,startRegion(game.minute,game.bench))}
}

export function pendingReceipt() {
  const game = regional()
  const steps:Operation[] = [
    'monitor',{request:'seeds',op:'accept'},{tune:{khz:146520,offset:0}},'wait',
    {request:'seeds',op:'receive'},{request:'seeds',op:'write',text:'OFFER SIX SEED BAGS AT LANDING'},
    {request:'seeds',op:'record'},relay,'wait',{request:'seeds',op:'send'},
  ]
  return {...game,region:steps.reduce(dispatch,game.region)}
}

export async function saveFile(game:Game) {
  return {name:'break-squelch.json',mimeType:'application/json',buffer:Buffer.from(await encode(game))}
}

export const complete = (r:Region) => ([
  {request:'seeds',op:'ack'},{request:'seeds',op:'write',text:'SEND FOUR KEEP TWO FOR MILL'},
  {request:'seeds',op:'record'},{tune:{khz:146520,offset:0}},'wait',
  {request:'seeds',op:'send'},{request:'seeds',op:'ack'},
] as Operation[]).reduce(dispatch,r)
export const field:Step[] = ['visit','ledger','kit','measure','battery','measure',{baud:1200},'decode']
export const finish:Step[] = ['file','copy',
  {claim:'storm',links:['copy.e07','clue.e09']},{claim:'recovery',links:['clue.e08','clue.e06']},
  'next',{khz:436510},'listen','next','next','next','next','next','next',{khz:436490},'listen','return']

export function afterEchoes() {
  const g = pendingReceipt()
  const route:Step[] = ['open','log',...field,...finish]
  return {...g,region:route.reduce(journey,complete(g.region!))}
}
