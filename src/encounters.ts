import { exchangeTime } from './echoRecord.ts'
import { localTime, nextWindow } from './schedule.ts'
import { landingProof, nextCart, cartMinutes, loadingMinutes, town, type Town } from './settlementRecord.ts'
import type { Region } from './region.ts'

export const visits = {
  Millcross:{
    choices:millChoices, id:'four-bags', title:'Four Bags, Not Six', speaker:'Rowan Hale',
    arrival:'The wheel thumps once every turn. Between thumps you can hear a child in the yard counting sacks out loud. They keep getting to five.',
    greeting:'Oh, you’re Northlight. Sorry, I meant to say something more impressive than that. It’s strange hearing you without the speaker.',
    clip:'rowan-meet', replies:[
      {id:'hello',label:'It’s good to finally meet you.',line:'You’re real, then. I’d been picturing someone much taller.'},
      {id:'business',label:'I came about the seed.',line:'Good. I’ve got six bags and three versions of when somebody’s coming for them.'},
    ],
  },
  Riverbend:{
    choices:landingChoices, id:'two-routes', title:'Two Routes, One Promise', speaker:'Nia Serrano',
    arrival:'A winch rattles to a stop. Someone on the boat whistles twice. Nia crosses a departure off the board without looking up.',
    greeting:'Northlight? Good. Give me a minute. I told two people I’d be in three places today.',
    clip:'nia-meet', replies:[
      {id:'hello',label:'What needs doing?',line:'See the crew down there? They can hold a window. I can’t ask them to stand around all morning.'},
      {id:'business',label:'I’m checking the mill collection.',line:'Four, right? The crew needs a loading point and a time before I send a cart.'},
      {id:'gate',label:'I passed your gate message.',line:'Thanks for checking the letter. Those gates are a long walk apart.'},
    ],
  },
} as const

export function arrival(r:Region) {
  const here = town(r)!
  const n = r.neighbors!
  if (n[here]!.first === r.minute) return visits[here].arrival
  if (here === 'Millcross') {
    if (n.loaded) return 'Two empty crates stand under the awning. Rowan looks up from the ledger.'
    if (cartState(r) === 'ready') return 'The driver backs the cart up to the counter. Rowan has the blue tags in hand.'
    return 'The wheel still catches on the same turn. Rowan moves a stack of labels to make room for you.'
  }
  if (n.receipt) return 'The four tags hang from a nail above the signed tally. The crew has moved on to the next load.'
  if (n.loaded) return 'A driver is passing a bundle of blue tags across the dispatch desk. The landing clerk counts them twice.'
  return 'The winch is quiet this time. Nia has a pencil tucked behind each ear.'
}

export type Reply = (typeof visits)[Town]['replies'][number]['id']
export type Inspection = 'person'|'tally'|'tags'|'ledger'|'set'|'dock'
export interface DialogueReply<Id extends string> { id:Id,label:string,line:string }
interface Node { text:string, clip?:string, replies?:readonly DialogueReply<Reply>[] }

export const millMemory = 'We used to get these little acknowledgments. Then you’d wait for the truck. And wait. I wonder what the folks at Bellweather wrote down.'

export type Decision = 'show-tally'|'remember'|'propose'|'defer'|'resume'|'book'|'wait-cart'|'load'|'receipt'
  | 'plan'|'file'|'retry'|'use-log'|'second'
export interface Choice {
  action:Decision
  label:string
  line?:string
  show?:Inspection
}

function millChoices(r:Region):Choice[] {
  const n = r.neighbors!
  if (!n.Millcross?.met || !n.tally || !n.tags) return []
  if (!n.proposed) return [{action:'propose',label:'Offer the mill yard for loading',show:'person'}]
  const options = cartChoices(r)
  if (n.receipt && !n.told) options.push({action:'show-tally',label:'Show the signed tally to Rowan',show:'person'})
  if (!n.memory) options.push({action:'remember',label:'Ask Rowan about the old requests',show:'person',line:millMemory})
  return options
}

function cartChoices(r:Region):Choice[] {
  const n = r.neighbors!
  if (n.deferred) return [{action:'resume',label:'Resume collection check'}]
  switch (cartState(r)) {
    case 'pending': return [{action:'defer',label:'Leave it pending',show:'person'}]
    case 'scheduled': return [{action:'wait-cart',label:'Wait for the cart · '+localTime(n.booking!.at)}]
    case 'ready': return [{action:'load',label:'Witness four bags loaded',show:'tags'}]
    default: return []
  }
}

function pathChoices(r:Region):Choice[] {
  const n = r.neighbors!
  if (!n.plan) return [{action:'plan',label:'Plan a fallback with Nia'}]
  if (n.filed) {
    if (!n.fallback) return [{action:'retry',label:'Reopen the direct check'}]
    if (n.second) return []
    return [{action:'second',label:'A Second Pair of Ears · Check another position',show:'person',
      line:'You’ve given me one position. Can you hear us from the other one too?'}]
  }
  const options:Choice[] = []
  if (landingProof(r) && !n.fallback) options.push({action:'use-log',label:'Use the original direct landing check'})
  if (n.fallback || n.limit) options.push({action:'file',show:'person',
    label:n.fallback ? 'Agree to try simplex next watch' : 'File limitation and keep Alder'})
  return options
}

function landingChoices(r:Region):Choice[] {
  const options:Choice[] = []
  const cart = cartState(r)
  if (cart === 'arrived') options.push({action:'receipt',label:'Verify four against the signed tally'})
  if (!r.neighbors?.Riverbend?.met) return options
  if (cart === 'pending' || cart === 'missed') options.push({
    action:'book',label:(cart==='missed' ? 'Reschedule' : 'Confirm')+' mill cart · '+localTime(nextCart(r.minute)),
    show:'person',line:'I’ve put the crew down for noon tomorrow. Mill yard, four bags.',
  })
  return options.concat(pathChoices(r))
}

export function cartState(r:Region) {
  const n = r.neighbors
  if (!n?.proposed || n.deferred) return 'idle'
  if (n.receipt) return 'verified'
  if (n.loaded) return r.minute >= n.loaded+cartMinutes ? 'arrived' : 'road'
  if (!n.booking) return 'pending'
  if (r.minute < n.booking.at) return 'scheduled'
  return r.minute < n.booking.at+loadingMinutes ? 'ready' : 'missed'
}

export function collection(r:Region) {
  const n = r.neighbors
  const facts = {id:visits.Millcross.id,title:visits.Millcross.title}
  if (!exchangeTime(r)) return {...facts,status:'unavailable',note:''}
  if (n?.deferred) return {...facts,status:'deferred',note:'Rowan left the date in pencil. Resume at the mill.'}
  switch (cartState(r)) {
    case 'verified': return {...facts,status:'resolved',note:'Riverbend signed for all four. The landing tally is in your log.'}
    case 'road': return {...facts,status:'waiting',note:'The cart is on the road. No receipt yet.'}
    case 'arrived': return {...facts,status:'active',note:'Check the landing tally at Riverbend for the driver’s four blue tags.'}
    case 'missed': return {...facts,status:'waiting',note:'Window missed. The bags are safe. Ask Nia for a new slot by radio or at Riverbend.'}
    case 'ready': return {...facts,status:'active',note:'Cart at the mill until 12:30. Check the tags and witness loading.'}
    case 'scheduled': return {...facts,status:'waiting',note:'Meet the crew at Millcross · '+localTime(n!.booking!.at)+'. You can wait there.'}
    case 'pending': return {...facts,status:'waiting',note:'Rowan can stage the four at the mill yard at Millcross. Ask Nia to confirm a time in person or by radio.'}
  }
  return {...facts,status:n?.Millcross?.met ? 'active' : 'available',note:'Meet Rowan at Millcross. Check the public tally and the blue tags together.'}
}

export function routePlan(r:Region) {
  const n = r.neighbors
  const facts = {id:visits.Riverbend.id,title:visits.Riverbend.title}
  if (!exchangeTime(r)) return {...facts,status:'unavailable',note:''}
  if (!n?.plan) return {...facts,status:'available',note:'Ask Nia at Riverbend about a fallback for Alder.'}
  if (n.filed) return {...facts,status:'resolved',note:n.fallback
    ? 'If Alder goes quiet, try simplex from '+n.fallback.site+'. Next Riverbend watch · '+localTime(nextWindow('Riverbend',r.minute))+'.'
    : 'No verified fallback. Check the next available relay window and review the direct path with Nia.'}
  if (n.fallback) return {...facts,status:'active',note:'Direct contact confirmed. Agree on a fallback with Nia at the landing.'}
  if (landingProof(r)) return {...facts,status:'active',note:'The original landing watch logged a direct exchange. Review it with Nia or make a fresh check.'}
  return {...facts,status:'waiting',note:'Check Riverbend simplex from Northlight or the ridge. Bring the result back to Nia, even if the path fails.'}
}

function nia(r:Region):Node {
  const n = r.neighbors!
  if (n.other) return {text:'Two places we can hear you from. I’ll write them both in the margin.'}
  if (n.filed && n.fallback) return {text:'Good. If one of us gets nothing next time, we know where else to try.',clip:'nia-route'}
  if (n.limit && !n.fallback) return {text:'A plan that works only in the notebook is still a problem. We can keep the next watch on Alder.'}
  if (n.fallback) return {text:'If Alder goes quiet, let’s try that position on the next watch.'}
  if (n.plan) return {text:'I can hold a window, but the crew can’t wait all morning. Let’s put down exactly what we know.'}
  return {text:'Alder made our lives easier. What if it goes quiet? I’d like a second way to reach you.'}
}

export function encounter(r:Region,object:Inspection):Node {
  const place = town(r)!
  const story = visits[place]
  const n = r.neighbors!
  if (object === 'person' && !n[place]?.met) return {
    text:story.greeting,clip:story.clip,
    replies:story.replies.filter(reply => {
      if (reply.id === 'business') return !n.booking
      return reply.id !== 'gate' || r.traffic?.gate?.messages[0]?.ack
    }),
  }
  if (object === 'person') return place === 'Riverbend' ? nia(r) : rowan(r)
  if (object === 'ledger') return {text:'Rowan’s copy · “Send four, keep two for mill.” Acknowledged '+localTime(exchangeTime(r)!)+'. The space for the driver’s mark is separate.'}
  if (object === 'dock') return {text:n.receipt ? 'The landing book bears the crew’s mark beside four blue tags.' :
    cartState(r) === 'arrived' ? 'The driver hands over four blue tags. A second hand has initialed four full sacks in the landing book.' :
    'No signed tally for this cart. A departure time alone can’t tell us what arrived.'}
  if (object === 'tags' && n.loaded) return {text:'The driver took the four blue tags with the load. The two reserve sacks stayed here.'}
  if (object === 'tags') return {text:'Four blue tags, all addressed to Riverbend. Two plain sacks stay behind the counter for local planting.'}
  if (object === 'tally') return {text:place === 'Millcross' ? 'A thumbprint in chalk beside the count. Only the stores committee can release the reserve.' : 'A string of crossings, some scratched out twice. The mill cart has its own line.'}
  return {text:'The crew needs this set. Use your own rig at Northlight or Alder Ridge to check the path.'}
}

function rowan(r:Region):Node {
  const n = r.neighbors!
  if (n.told) return {text:'Riverbend confirmed all four arrived. That’s one promise we can mark complete.',clip:'rowan-receipt'}
  if (n.loaded) return {text:'I saw those four go. Let’s get a second count at the other end.'}
  if (cartState(r) === 'missed') return {text:'We put them back under cover. Can you get us another time?'}
  if (cartState(r) === 'ready') return {text:'The cart is here. Give me a hand counting the blue tags as they go on?'}
  if (n.booking) return {text:'That’s a time I can put on the board. I’ll have the four out under the awning.'}
  if (n.deferred) return {text:'Leave it pending. I’ll take “I don’t know” over something I have to explain away tomorrow.'}
  if (n.proposed) return {text:'Do you know when they can send the cart? That empty space on the board reminds me of the old requests.'}
  return {text:'Four can go. Two stay here. The crew can take them from the mill yard at Millcross. I need a time. Check the board against the blue tags for me?'}
}
