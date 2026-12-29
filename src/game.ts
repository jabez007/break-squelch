import { adjust, newRadio, receive, type Setting } from './radio.ts'
import { circuit, operate, startBench, type BenchAction } from './bench.ts'

export const objectives = [
  'Meet your mentor', 'Diagnose the circuit', 'Repair the receiver',
  'Explore the spectrum', 'Find a transmission', 'Salvage a microphone', 'Make first contact',
]

export function newGame() {
  return {
    step: 0, asked: false, bench: startBench('Fuse'), radio: newRadio(),
    field: startBench('Lead'), packed: false, away: false, testing: false,
    microphone: false, connected: false, called: false, coached: false, feedback: '',
  }
}
export type Game = ReturnType<typeof newGame>
export type Command = 'ask' | 'start' | 'continue' | { bench: BenchAction }
  | Setting | 'listen' | 'log' | 'pack' | 'travel' | 'test' | 'take' | 'return'
  | 'connect' | 'identify' | 'anonymous' | 'report' | 'unclear'

function workshop(g: Game, action: Command) {
  if (typeof action === 'object' && 'bench' in action) {
    const bench = operate(g.bench, action.bench)
    return { ...g, bench, step: bench.diagnosed ? 2 : 1 }
  }
  if (action === 'continue' && circuit(g.bench).amps) return { ...g, step: 3 }
  return g
}

function expedition(g: Game, action: Command) {
  if (!g.away) {
    if (action === 'pack') return { ...g, packed: true }
    if (action === 'travel' && g.packed) return { ...g, away: true }
    return g
  }
  if (action === 'return') {
    // The shared dial has moved while the player was away.
    return { ...g, away: false, testing: false, step: g.microphone ? 6 : 5, radio: newRadio() }
  }
  if (action === 'test' && !g.microphone) return { ...g, testing: true }
  if (g.testing) {
    if (typeof action === 'object' && 'bench' in action) {
      return { ...g, field: operate(g.field, action.bench) }
    }
    if (action === 'continue' && circuit(g.field).amps) return { ...g, testing: false }
  } else if (action === 'take' && circuit(g.field).amps) {
    return { ...g, microphone: true }
  }
  return g
}

function contact(g: Game, action: Command) {
  if (action === 'connect') return { ...g, connected: true, feedback: '' }
  if (!g.connected || !g.radio.listening || !receive(g.radio).readable) {
    return { ...g, feedback: 'Connect the microphone and listen for a clear call before replying.' }
  }
  if (!g.called && action === 'anonymous') {
    return { ...g, coached: true, feedback: 'Alder needs to know who is calling. Give both station IDs.' }
  }
  if (action === 'identify') return { ...g, called: true, feedback: '' }
  if (g.called && action === 'unclear') {
    return { ...g, coached: true, feedback: 'You copied every word. Give a report that matches what you heard.' }
  }
  if (g.called && action === 'report') return { ...g, step: 7, feedback: '' }
  return g
}

function tune(g: Game, action: Command) {
  if (action === 'AM' || action === 'FM' || (typeof action === 'object' && !('bench' in action))) {
    const radio = adjust(g.radio, action)
    if (radio === g.radio) return g
    return { ...g, radio, step: g.step === 3 && radio.khz !== g.radio.khz ? 4 : g.step, called: false, feedback: '' }
  }
  if (action === 'listen') return { ...g, radio: { ...g.radio, listening: true }, feedback: '' }
  if (g.step === 4 && action === 'log' && g.radio.listening && receive(g.radio).readable) {
    return { ...g, step: 5 }
  }
  return g.step === 6 ? contact(g, action) : g
}

export function play(g: Game, action: Command): Game {
  switch (g.step) {
    case 0:
      if (action === 'ask') return { ...g, asked: true }
      if (action === 'start') return { ...g, step: 1 }
      return g
    case 1:
    case 2: return workshop(g, action)
    case 3:
    case 4:
    case 6: return tune(g, action)
    case 5: return expedition(g, action)
    default: return g
  }
}

export function mentor(g: Game) {
  if (g.step === 0) return g.asked
    ? "Three nights ago, every voice on this band cut out at once. I don't know why. If we can get this rig working, we can ask who else heard it."
    : "I'm Mara. I used to hear half the valley on this radio. Now the receiver won't even turn on. Think you can help me bring it back to life?"
  if (g.step === 1) return "One part has a break in it. Where does the voltage disappear? Check both ends before you call it."
  if (g.step === 2 && g.bench.on && g.bench.fixed) return "The receiver is alive! You can try a different load here or continue to the radio."
  if (g.step === 2) return g.bench.fixed
    ? "Switch the supply on to see whether the receiver draws current."
    : "That's the fault. Switch off the supply, fit the spare and power it up again."
  if (g.step === 3) return "We're listening on the two meter band. Slide the dial or tap a peak. Each peak means there's energy on that frequency."
  if (g.step === 4) return "Look for a voice. Try FM at the taller peak and press Listen. Squelch mutes anything below its threshold."
  if (g.step === 5) {
    if (!g.away) return "Alder! I thought we'd lost them. Our mic is missing, but there's a spare in the signal hut on West Ridge. Take the meter and repair kit."
    if (g.microphone) return "The microphone is in your pack. Head back before the light goes."
    if (g.field.fixed && !g.field.on) return "The lead is back in place. Switch the tester on to check the microphone."
    if (g.field.diagnosed && !g.field.fixed) return "The lead is broken. Switch off the supply before fitting a spare."
    if (circuit(g.field).amps) return "The tester lights up. The mic passes its sound check. Take it back to Pine Ridge."
    return "The portable microphone tester is dead. Trace its circuit to get a reading on the spare mic."
  }
  if (g.called && g.step === 6) return "Alder heard you. Tell them how well their voice came through."
  if (g.step === 6) return g.connected
    ? "The dial moved. Check your logbook, tune back to Alder and listen before you call. We go by Pine Ridge."
    : "Plug in the microphone. These station names are just for our simulation."
  return "A real voice on the other side of that ridge. And three lights? Let's keep that in the log until we know more."
}
