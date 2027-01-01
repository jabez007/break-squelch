import type { Planning } from './technician/privileges.ts'
import type { Exam } from './technician/exam.ts'
import type { Region } from './region.ts'
import { entry, type Entry } from './story.ts'
import { arrival, firstCall, nextChange, onAir } from './schedule.ts'
import { adjust, newRadio, receive, type Setting } from './radio.ts'
import { circuit, consultGuide, operate, startBench, type BenchAction } from './bench.ts'

export const objectives = [
  'Meet your mentor', 'Diagnose the circuit', 'Repair the receiver',
  'Explore the spectrum', 'Find a transmission', 'Salvage a microphone', 'Make first contact',
]

export function newGame() {
  return {
    minute: arrival, evidence: [] as Entry[],
    step: 0, asked: false, bench: startBench('Fuse'), radio: newRadio(),
    field: startBench('Lead'), fieldStarted: false, packed: false, away: false, testing: false,
    microphone: false, connected: false, called: false, coached: false, feedback: '',
  }
}
export type Game = ReturnType<typeof newGame> & { region?: Region, exam?: Exam, plans?: Planning }
export type Command = 'ask' | 'start' | 'continue' | 'manual' | { bench: BenchAction }
  | Setting | 'wait' | 'ask-rowan' | 'listen' | 'log' | 'pack' | 'travel' | 'test' | 'take' | 'return'
  | 'connect' | 'identify' | 'anonymous' | 'report' | 'unclear'

function workshop(g: Game, action: Command) {
  if (typeof action === 'object' && 'bench' in action) {
    const bench = operate(g.bench, action.bench)
    if (bench.diagnosed && !g.bench.diagnosed) {
      return { ...g, bench, step: 2, evidence: [entry('clue.e02', g.minute)] }
    }
    return { ...g, bench }
  }
  if (action === 'continue' && circuit(g.bench).amps) return { ...g, step: 3, minute: firstCall }
  return g
}

function expedition(g: Game, action: Command) {
  if (!g.away) {
    if (action === 'pack') return { ...g, packed: true }
    if (action === 'travel' && g.packed) return { ...g, away: true, minute: g.minute + 25 }
    return g
  }
  if (action === 'return') {
    // The shared dial has moved while the player was away.
    return { ...g, minute: g.minute + 25, away: false, testing: false, step: g.microphone ? 6 : 5, radio: newRadio() }
  }
  if (action === 'test' && !g.microphone) return { ...g, testing: true, fieldStarted: true }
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
  if (!g.connected || !g.radio.listening || !receive(g.radio, g.minute).readable) {
    return { ...g, feedback: 'Connect the microphone and listen for a clear call before replying.' }
  }
  if (!g.called && action === 'anonymous') {
    return { ...g, coached: true, feedback: 'Rowan needs to know who is calling. Give both station IDs.' }
  }
  if (action === 'identify') return { ...g, called: true, feedback: '' }
  if (g.called && action === 'unclear') {
    return { ...g, coached: true, feedback: 'You copied every word. Give a report that matches what you heard.' }
  }
  if (g.called && action === 'report') {
    return { ...g, step: 7, feedback: '', evidence: [...g.evidence, entry('clue.e03', g.minute)] }
  }
  return g
}

function tune(g: Game, action: Command) {
  if (action === 'AM' || action === 'FM' || (typeof action === 'object' && !('bench' in action))) {
    const radio = adjust(g.radio, action)
    if (radio === g.radio) return g
    return { ...g, radio, step: g.step === 3 && radio.khz !== g.radio.khz ? 4 : g.step, called: false, feedback: '' }
  }
  if (action === 'wait') {
    return { ...g, minute: nextChange(g.minute), radio: { ...g.radio, listening: false }, called: false, feedback: '' }
  }
  if (action === 'listen') return { ...g, radio: { ...g.radio, listening: true }, feedback: '' }
  if (g.step === 4 && action === 'log' && g.radio.listening && receive(g.radio, g.minute).readable) {
    return { ...g, step: 5, evidence: [...g.evidence, entry('observation.millcross.first-reception', g.minute)] }
  }
  return g.step === 6 ? contact(g, action) : g
}

export function play(g: Game, action: Command): Game {
  if (action === 'manual') {
    const field = g.away || g.fieldStarted ? consultGuide(g.field) : g.field
    return field === g.field ? g : { ...g, field }
  }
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
    case 7:
      if (action === 'ask-rowan' && !g.evidence.some(e => e.id === 'clue.e01')) {
        return { ...g, evidence: [...g.evidence, entry('clue.e01', g.minute)] }
      }
      return g
    default: return g
  }
}

export function mentor(g: Game) {
  if (g.step === 0) return g.asked
    ? "Eleven months ago we lost the phone lines. I kept hearing voices for weeks after that. My log tells us what I heard here. Across the valley? We'd have to ask."
    : "Evelyn Calder. Call me Ev. Welcome to Northlight. There's a chair, a meter and a receiver that won't turn on. I'll take the chair. Can you find the fault?"
  if (g.step === 1) return "One part has a break in it. Where does the voltage disappear? Check both ends before you call it."
  if (g.step === 2 && g.bench.on && g.bench.fixed) return "The receiver is alive! You can try a different load here or continue to the radio."
  if (g.step === 2) return g.bench.fixed
    ? "Switch the supply on to see whether the receiver draws current."
    : "That's the fault. Switch off the supply, fit the spare and power it up again."
  if ([3, 4, 6].includes(g.step) && !onAir(g.minute)) return "The calling window closed. A quiet radio only tells us what we're receiving. Skip ahead to the next window and try again."
  if (g.step === 3) return "We're listening on the two meter band. Slide the dial or tap a peak. Each peak means there's energy on that frequency."
  if (g.step === 4) return "Look for a voice. Try FM at the taller peak and press Listen. Squelch mutes anything below its threshold."
  if (g.step === 5) {
    if (!g.away && g.packed) return "The truck's ready. Look for a spare mic at Larch Depot. Test it before you bring it back."
    if (!g.away) return "Well. There you are, Rowan. The cord on our mic is split. Larch Depot used to keep spares. Pack the meter and repair kit for the ride."
    if (g.microphone) return "The microphone is in your pack. Head back before the light goes."
    if (g.field.fixed && !g.field.on) return "The lead is back in place. Switch the tester on to check the microphone."
    if (g.field.diagnosed && !g.field.fixed) return "The lead is broken. Switch off the supply before fitting a spare."
    if (circuit(g.field).amps) return "The tester lights up. The mic passes its sound check. Take it back to Northlight."
    return "The portable microphone tester is dead. Trace its circuit to get a reading on the spare mic."
  }
  if (g.called && g.step === 6) return "Rowan heard you. Tell them how well their voice came through."
  if (g.step === 6) return g.connected
    ? "The dial moved. Check your logbook, tune back to Millcross and listen before you call. We go by Northlight."
    : "Plug in the microphone. These station names are just for our simulation."
  if (g.evidence.some(e => e.id === 'clue.e01')) return "One receiver in one town. That's a start. We still need to hear what happened in Riverbend."
  return "I've marked Alder Ridge on the map. We used to pass messages to Riverbend through the tower there. I wonder if we still can."
}
