import type { Command, Game } from '../game.ts'
import { call, acknowledgement, routeRequest } from '../story.ts'
import { receive } from '../radio.ts'

const [id, tea, hands, read, over] = acknowledgement.split(/(?<=\.) |(?<=\?) /)
const [intro, here, listen, end] = call.split(/(?<=\.) /)
const [route, seed] = routeRequest.split(/(?<=\?) /)
export const recordings = {
  reception:[['call',intro+' '+here,3.8],['listen',listen+' '+end,3]],
  response:[['answer',id,2.4],['tea',tea+' '+hands,4.5],['read',read+' '+over,2.6]],
  home:[['ev','Well. There you are, Rowan.',3.3]],
  contact:[['route',route,3],['seed',seed,3.7],
    ['evmap',"I've marked Alder Ridge on the map. We used to pass messages to Riverbend through the tower there. I wonder if we still can.",8.1]],
} as const
export type Cue = keyof typeof recordings

export function cueAfter(g:Readonly<Game>, command:Command):Cue | undefined {
  if (command === 'listen' && !g.called && g.radio.listening && receive(g.radio,g.minute).readable) return 'reception'
  if (command === 'identify' && g.called) return 'response'
  if (command === 'log' && g.step === 5) return 'home'
  if (command === 'report' && g.step === 7) return 'contact'
}
