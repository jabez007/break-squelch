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

export const requestIds = ['seeds','landing'] as const
export type RequestId = typeof requestIds[number]
interface Request {
  title:string
  from:Correspondent
  to:Correspondent
  discovery:'link' | 'watch'
  directOnly:boolean
  offer:string
  texts:string[]
  replies?:string[]
  outcome:string
  followUp:string
  hint:string
}

export const requests: Record<RequestId,Request> = {
  seeds: {
    title:'Seed exchange', from:'rowan', to:'nia', discovery:'link', directOnly:false,
    offer:'Rowan left a request. “We have seed for Riverbend. Can you bring back their count?”',
    texts:['OFFER SIX SEED BAGS AT LANDING', 'OFFER FOUR BEAN SACKS AT LANDING'],
    replies:['SEND FOUR KEEP TWO FOR MILL', 'SEND THREE KEEP ONE FOR MILL'],
    outcome:'Millcross has split the seed for collection and local planting.',
    followUp:'The bags are marked. Nobody has to guess what stays here.',
    hint:'On Millcross use simplex. Copy the words, then switch to Riverbend and advance to their watch. You can use Alder outside the simplex-only watch. Bring the reply back on Millcross simplex.',
  },
  landing: {
    title:'Landing watch', from:'landing', to:'rowan', discovery:'watch', directOnly:true,
    offer:'The Riverbend landing crew needs a direct radio check. “Can you pass our loading point to the mill?”',
    texts:['LOAD AT EAST STEPS AFTER DAWN', 'LOAD AT WEST STEPS BEFORE DUSK'],
    outcome:'Millcross has posted the landing instructions for the cart crew.',
    followUp:'The cart crew has the new directions. We can stop sending a runner.',
    hint:'The landing operator only has simplex. Use the Riverbend memory with zero offset. Try a vertical on the mast at 5 W, or take the rig to Alder Ridge. Relay the words to Millcross.',
  },
}
