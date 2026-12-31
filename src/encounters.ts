import { exchangeTime } from './echoRecord.ts'
import { localTime } from './schedule.ts'
import { town, type Town } from './settlementRecord.ts'
import type { Region } from './region.ts'

export const visits = {
  Millcross:{
    id:'four-bags', title:'Four Bags, Not Six', speaker:'Rowan Hale',
    arrival:'The wheel thumps once every turn. Between thumps you can hear a child in the yard counting sacks out loud. They keep getting to five.',
    greeting:'Oh, you’re Northlight. Sorry, I meant to say something more impressive than that. It’s strange hearing you without the speaker.',
    clip:'rowan-meet', replies:[
      {id:'hello',label:'It’s good to finally meet you.',line:'You’re real, then. I’d been picturing someone much taller.'},
      {id:'business',label:'I came about the seed.',line:'Good. I’ve got six bags and three versions of when somebody’s coming for them.'},
    ],
  },
  Riverbend:{
    id:'two-routes', title:'Two Routes, One Promise', speaker:'Nia Serrano',
    arrival:'A winch rattles to a stop. Someone on the boat whistles twice. Nia crosses a departure off the board without looking up.',
    greeting:'Northlight? Good. Give me a minute. I told two people I’d be in three places today.',
    clip:'nia-meet', replies:[
      {id:'hello',label:'What needs doing?',line:'See the crew down there? They can hold a window. I can’t ask them to stand around all morning.'},
      {id:'business',label:'I’m checking the mill collection.',line:'I can put a cart on that road once the mill gives us a loading point.'},
      {id:'gate',label:'I passed your gate message.',line:'And they met on time. One letter saved them a long walk.'},
    ],
  },
} as const

export type Reply = (typeof visits)[Town]['replies'][number]['id']
export type Inspection = 'person'|'tally'|'tags'|'ledger'|'set'|'dock'
interface Node { text:string, clip?:string, replies?:readonly {id:Reply,label:string,line:string}[] }

export function collection(r:Region) {
  const n = r.neighbors
  const facts = {id:visits.Millcross.id,title:visits.Millcross.title}
  if (!exchangeTime(r)) return {...facts,status:'unavailable',note:''}
  if (n?.deferred) return {...facts,status:'deferred',note:'Rowan left the date in pencil. Resume at the mill.'}
  if (n?.proposed) return {...facts,status:'waiting',note:'The mill has offered the yard. Ask Nia to confirm a time in person or by radio.'}
  return {...facts,status:n?.Millcross?.met ? 'active' : 'available',note:'Meet Rowan at Millcross. Check the public tally and the blue tags together.'}
}

export function encounter(r:Region,object:Inspection):Node {
  const place = town(r)!
  const story = visits[place]
  const n = r.neighbors!
  if (object === 'person' && !n[place]?.met) return {
    text:story.greeting,clip:story.clip,
    replies:story.replies.filter(reply => reply.id !== 'gate' || r.traffic?.gate?.messages[0]?.ack),
  }
  if (object === 'ledger') return {text:'Rowan’s copy · “Send four, keep two for mill.” Acknowledged '+localTime(exchangeTime(r)!)+'. The space for the driver’s mark is separate.'}
  if (object === 'tags') return {text:'Four blue tags, all addressed to Riverbend. Two plain sacks stay behind the counter for local planting.'}
  if (object === 'tally') return {text:place === 'Millcross' ? 'A thumbprint in chalk beside the count. Only the stores committee can release the reserve.' : 'A string of crossings, some scratched out twice. The mill cart has its own line.'}
  if (object === 'set') return {text:'The crew needs this set. Use your own rig at Northlight or Alder Ridge to check the path.'}
  if (place === 'Riverbend') return {text:'Alder made our lives easier. What if it goes quiet? I’d like a second way to reach you.'}
  if (n.deferred) return {text:'Leave it pending. I’ll take “I don’t know” over something I have to explain away tomorrow.'}
  if (n.proposed) return {text:'We used to get these little acknowledgments. Then you’d wait for the truck. And wait. I wonder what the folks at Bellweather wrote down.'}
  return {text:'Four can go. Two stay here. I just need to tell somebody when to have them ready. Check the board against the blue tags for me?'}
}
