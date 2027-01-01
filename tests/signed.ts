import { afterEchoes } from './checkpoints.ts'
import { standWatch, type WatchAction } from '../src/watch.ts'
import { assignments } from '../src/watchContent.ts'

export function afterWatch() {
  const game = afterEchoes()
  const nia = {tune:{khz:146550,offset:0}} as const
  const id = {identify:true} as const
  const steps:WatchAction[] = [
    'start',{plan:{isolated:true,clear:true,access:true,fuse:true,minutes:2,amps:2}},'checkPower',
    {measure:'installed'},{measure:'near'},{predict:'same'},{measure:'far'},{repair:'feeder'},{measure:'installed'},
    nia,{book:'Riverbend'},'listen','yield','listen',id,{call:'check'},'clarify',
    {draft:assignments.watch.priority},'copy',{call:'receipt'},
    {tune:{khz:146520,offset:0}},{book:'Millcross'},'listen',id,{call:'open'},{call:'hold'},
    {call:'relay'},{call:'ack'},{call:'release'},nia,{book:'Riverbend'},'yield','listen',
    {call:'routine'},id,{call:'close'},
  ]
  const r = steps.reduce((state,a)=>standWatch(state,a,1),game.region)
  const minute = r.watch!.current.events.find(e=>e.duty==='ack')!.minute
  return {...game,region:standWatch(standWatch(r,{file:minute},1),'leave',1)}
}
