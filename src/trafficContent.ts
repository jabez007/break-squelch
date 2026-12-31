import type { SignalId } from './reception.ts'
import { channels, type Station } from './network.ts'

// Stable IDs keep operator assignments separate from the station on duty.
export const communities = {
  millcross: { name:'Millcross', station:'Millcross' },
  riverbend: { name:'Riverbend', station:'Riverbend' },
  northlight: { name:'Northlight', station:'Northlight' },
} as const
export const operators = {
  rowan: { name:'Rowan Hale', community:'millcross' },
  nia: { name:'Nia Serrano', community:'riverbend' },
  landing: { name:'Landing watch', community:'riverbend' },
  ev: { name:'Ev Calder', community:'northlight' },
} as const
export const correspondents = ['rowan','nia','landing'] as const
export type Correspondent = typeof correspondents[number]
export function stationOf(id:Correspondent): Station {
  return communities[operators[id].community].station
}
export const stations = ['Millcross','Riverbend'] as const
export function frequencies(station:Station) {
  return channels.filter(c => c.station === station)
}

export const recurringIds = ['seeds','landing'] as const
export const requestIds = ['gate',...recurringIds] as const
export type RequestId = typeof requestIds[number]
interface Request {
  title:string
  from:Correspondent
  to:Correspondent
  discovery:'link' | 'watch'
  directOnly:boolean
  offer:string
  texts:SignalId[]
  replies?:SignalId[]
  outcome:string
  followUp:string
  hint:string
}

export function scriptFor(id:RequestId,round:number,reply=false) {
  const rule = requests[id]
  const variants = reply ? rule.replies! : rule.texts
  return variants[(round-1)%variants.length]
}

export const meetingReceipt = 'Good. Now Dad won’t spend the morning at the wrong gate.'

export const requests: Record<RequestId,Request> = {
  gate: {
    title:'The First Useful Message', from:'nia', to:'rowan', discovery:'link', directOnly:false,
    offer:'Rowan’s dad is heading out to meet the crew. Nia needs you to pass the meeting point and time to Rowan at Millcross.',
    texts:['gate'],
    outcome:'Rowan · “'+meetingReceipt+'”',
    followUp:'Dad has the meeting point. Thanks for getting it right.',
    hint:'Tune to Riverbend. Mark any gaps, then ask Nia to say it again on a two-way path. Read it back before switching to Millcross simplex.',
  },
  seeds: {
    title:'Seed exchange', from:'rowan', to:'nia', discovery:'link', directOnly:false,
    offer:'Rowan left a request. “We have seed for Riverbend. Can you bring back their count?”',
    texts:['seeds','beans'],
    replies:['reply','spare'],
    outcome:'Millcross has split the seed for collection and local planting.',
    followUp:'The bags are marked. Nobody has to guess what stays here.',
    hint:'On Millcross use simplex. Check the count and location, read back, then switch to Riverbend and advance to their watch. You can use Alder outside the simplex-only watch. Bring the reply back on Millcross simplex.',
  },
  landing: {
    title:'Landing watch', from:'landing', to:'rowan', discovery:'watch', directOnly:true,
    offer:'The Riverbend landing crew needs a direct radio check. “Can you pass our loading point to the mill?”',
    texts:['landing','west'],
    outcome:'Millcross has posted the landing instructions for the cart crew.',
    followUp:'The cart crew has the new directions. We can stop sending a runner.',
    hint:'The landing operator only has simplex. Use the Riverbend memory with zero offset. Try a vertical on the mast at 5 W, or take the rig to Alder Ridge. Relay the directions to Millcross.',
  },
}
