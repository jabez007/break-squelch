import quarry from '../art/quarry.webp'
import { quarryMinutes, town } from '../settlementRecord.ts'
import mill from '../art/millcross.webp'
import landing from '../art/riverbend.webp'
import { Moon, Archive, BookOpen, BookMarked, Boxes, Cable, ClipboardList, Footprints, Map, MessageCircle, Radio, Satellite, Wrench, RadioTower } from '@lucide/vue'
import shack from '../art/shack.png'
import depot from '../art/depot.png'
import ridge from '../art/alder.webp'
import archive from '../art/bellweather.webp'
import type { Game } from '../game.ts'

// Coordinates are percentages of the uncropped painting, independent of map geometry.
function point<T extends string>(id:T, label:string, icon:typeof Radio, x:number, y:number) {
  return { id, label, icon, x, y }
}
export const places = {
  Northlight: {
    name:'Northlight Shack', art:shack, alt:'Ev Calder sits by a radio overlooking the forest and a distant tower.',
    points:[
      point('bench','Use workbench',Wrench,57,60),
      point('radio','Use transceiver',Radio,39,68),
      point('ev','Speak to Ev',MessageCircle,74,47),
      point('map','Basin map',Map,28,90),
      point('log',"Ev's log",BookMarked,55,85),
      point('manual','Read handbook',BookOpen,8,84),
      point('storage','Storage cabinet',Boxes,95,31),
      point('exit','Trailhead',Footprints,94,81),
      point('board','Work board',ClipboardList,60,72),
      point('rest','Rest until morning',Moon,90,61),
    ],
  },
  Depot: {
    name:'Larch Depot', art:depot, alt:'A trail leads through the pines to Larch Depot and a tool case.',
    points:[
      point('tester','Tool case',Wrench,89,58), point('mic','Spare microphone',Cable,79,79),
      point('exit','Trail to Northlight · 25 min',Footprints,51,72),
    ],
  },
  Ridge: {
    name:'Alder Ridge', art:ridge, alt:'A relay cabinet and portable rig overlook the river. The return trail runs behind the tower.',
    points:[
      point('bench','Use relay cabinet',Wrench,17,54),
      point('plate','Read service plate',ClipboardList,26,44),
      point('path','Inspect terrain',Map,63,47),
      point('radio','Use portable rig',Radio,72,72),
      point('tower','Inspect feed line',RadioTower,37,28),
      point('exit','Downhill trail',Footprints,93,67),
    ],
  },
  Millcross: {
    name:'Millcross stores', art:mill, alt:'Rowan leans across a counter next to a chalkboard. The seed crates overlook the watermill.',
    points:[
      point('person','Speak to Rowan',MessageCircle,77,49),
      point('tally','Public stores board',ClipboardList,61,39),
      point('tags','Blue seed tags and crates',Boxes,18,79),
      point('agreement','Agreement ledger',BookMarked,44,85),
      point('set','Mill radio',Radio,93,76),
      point('map','Basin map',Map,12,32),
    ],
  },
  Riverbend: {
    name:'Riverbend landing', art:landing, alt:'Nia watches a cargo boat from a desk beside the radio. Two workers stack crates below the departures board.',
    points:[
      point('person','Speak to Nia',MessageCircle,23,48),
      point('tally','Departure schedule',ClipboardList,93,41),
      point('dock','Landing tally',Boxes,74,76),
      point('set','Dispatch radio',Radio,43,73),
      point('map','Basin map',Map,7,33),
    ],
  },
  Quarry: {
    name:'Quarry Exchange', art:quarry, alt:'Tomas leans over the meter. Ben takes notes below a mended clock. A toy truck sits by the drawers.',
    points:[
      point('tomas','Talk to Tomas',MessageCircle,22,54),
      point('ben','Talk to Ben',MessageCircle,69,53),
      point('orders','Work orders',ClipboardList,51,43),
      point('stock','Compare stock tags',Boxes,79,35),
      point('test','Test bench',Wrench,52,79),
      point('returns','Return shelf',Archive,93,30),
      point('map','Basin map',Map,10,44),
      point('exit','Return to Northlight · '+quarryMinutes+' min',Footprints,9,74),
    ],
  },
  Bellweather: {
    name:'Bellweather Station', art:archive, alt:'Rain streaks the windows. Imani waits by the files, a receiver, an open ledger and a portable kit.',
    points:[
      point('index','Public request index',ClipboardList,52,46),
      point('shelf','Technical shelf',BookMarked,39,32),
      point('imani','Speak to Imani',MessageCircle,77,44),
      point('ledger','Read ledger',BookOpen,47,81),
      point('kit','Open blue case',Boxes,90,72),
      point('packet','Use archive receiver',Radio,20,56),
      point('pass','Load training pass',Satellite,34,65),
      point('notes','Compare records',Archive,69,74),
      point('exit','Leave by the hall',Footprints,61,39),
    ],
  },
} as const
export type Place = keyof typeof places
export function location(game:Readonly<Game>):Place {
  const visiting = game.region && town(game.region)
  if (game.region?.view==='Quarry') return 'Quarry'
  if (visiting) return visiting
  if (game.region?.view === 'depot') return 'Depot'
  if (game.region?.echo?.view === 'archive') return 'Bellweather'
  if (game.region?.site === 'Ridge') return 'Ridge'
  return game.away ? 'Depot' : 'Northlight'
}
export type Target = (typeof places)[Place]['points'][number]['id']
