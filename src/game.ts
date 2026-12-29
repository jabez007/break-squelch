import { circuit, operate, startBench, type BenchAction } from './bench.ts'

export const objectives = [
  'Meet your mentor', 'Diagnose the circuit', 'Repair the receiver',
  'Explore the spectrum', 'Find a transmission', 'Salvage a microphone', 'Make first contact',
]

export function newGame() {
  return {
    step: 0, asked: false, bench: startBench('Fuse'),
  }
}
export type Game = ReturnType<typeof newGame>
export type Command = 'ask' | 'start' | 'continue' | { bench: BenchAction }

export function play(g: Game, action: Command): Game {
  if (g.step === 0) {
    if (action === 'ask') return { ...g, asked: true }
    if (action === 'start') return { ...g, step: 1 }
  }
  if (g.step === 1 || g.step === 2) {
    if (typeof action === 'object') {
      const bench = operate(g.bench, action.bench)
      return { ...g, bench, step: bench.diagnosed ? 2 : 1 }
    }
    if (action === 'continue' && circuit(g.bench).amps) return { ...g, step: 3 }
  }
  return g
}

export function mentor(g: Game) {
  if (g.step === 0) return g.asked
    ? "Three nights ago, every voice on this band cut out at once. I don't know why. If we can get this rig working, we can ask who else heard it."
    : "I'm Mara. I used to hear half the valley on this radio. Now the receiver won't even turn on. Think you can help me bring it back to life?"
  if (g.step === 1) return "One part has a break in it. Where does the voltage disappear? Check both ends before you call it."
  if (g.step === 2) return g.bench.fixed
    ? "Close the switch. Try doubling the resistance and watch the current. Do you see the relationship?"
    : "That's the fault. Switch off the supply, fit the spare and power it up again."
  return "Hear that hiss? The receiver is back."
}
