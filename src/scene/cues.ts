import type { Command, Game } from '../game.ts'
import { call, acknowledgement, routeRequest } from '../story.ts'
import { receive } from '../radio.ts'

const [id, tea, hands, read, over] = acknowledgement.split(/(?<=\.) |(?<=\?) /)
const [intro, here, listen, end] = call.split(/(?<=\.) /)
const [route, seed] = routeRequest.split(/(?<=\?) /)
export const recordings = {
  reception:[['call',intro+' '+here,4],['listen',listen+' '+end,3]],
  response:[['answer',id,2.3],['tea',tea+' '+hands,5.1],['read',read+' '+over,2.6]],
  home:[['ev','Well. There you are, Rowan.',3.3]],
  contact:[['route',route,3.4],['seed',seed,4],
    ['evmap',"I've marked Alder Ridge on the map. We used to pass messages to Riverbend through the tower there. I wonder if we still can.",8.1]],
} as const
export type Cue = keyof typeof recordings

export function cueAfter(g:Readonly<Game>, command:Command):Cue | undefined {
  if (command === 'listen' && !g.called && g.radio.listening && receive(g.radio,g.minute).readable) return 'reception'
  if (command === 'identify' && g.called) return 'response'
  if (command === 'log' && g.step === 5) return 'home'
  if (command === 'report' && g.step === 7) return 'contact'
}

// A device can start late or suspend while animation frames keep arriving.
// Muted and text-only playback use visible time because there is no audio clock.
export function waitForCue(end:number,signal:AbortSignal,position?:()=>number,onFrame?:()=>void) {
  return new Promise<void>(resolve => {
    let elapsed = 0
    let last = performance.now()
    const reset = () => { last = performance.now() }
    function tick(now:number) {
      if (!document.hidden) elapsed += (now-last)/1000
      last = now
      onFrame?.()
      if ((position?.() ?? elapsed) < end) frame = requestAnimationFrame(tick)
      else resolve()
    }
    document.addEventListener('visibilitychange',reset,{signal})
    let frame = requestAnimationFrame(tick)
    signal.addEventListener('abort',() => { cancelAnimationFrame(frame); resolve() },{once:true})
  })
}
