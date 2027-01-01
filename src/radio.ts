import { firstCall, onAir } from './schedule.ts'
import { call, millcross } from './story.ts'

export const low = 146400
export const high = 146600
export const channel = millcross.khz
export const mhz = (khz: number) => (khz / 1000).toFixed(3)

export function newRadio() {
  return { khz: low, squelch: 2, mode: 'FM' as 'FM' | 'AM', listening: false }
}
export type Radio = ReturnType<typeof newRadio>
export type Setting = Radio['mode'] | { khz: number } | { squelch: number }

export function adjust(r: Radio, setting: Setting): Radio {
  const next = { ...r, listening: false }
  if (typeof setting === 'string') return { ...next, mode: setting }
  if ('khz' in setting) {
    const f = setting.khz
    return f >= low && f <= high && f % 5 === 0 ? { ...next, khz: f } : r
  }
  const s = setting.squelch
  return Number.isInteger(s) && s >= 0 && s <= 10 ? { ...next, squelch: s } : r
}

// A continuous beacon, a scheduled voice station and a relative noise floor.
export function strength(khz: number, minute = firstCall) {
  const voice = onAir(minute) ? 9 - Math.abs(khz - channel) * 0.8 : 0
  return Math.max(1, voice, 6 - Math.abs(khz - 146440) * 0.6)
}

export function receive(r: Radio, minute = firstCall) {
  const level = strength(r.khz, minute)
  const muted = level < r.squelch
  const readable = onAir(minute) && !muted && r.khz === channel && r.mode === millcross.mode
  let text = call
  if (muted) text = 'Squelch closed. Try a stronger signal or lower the threshold.'
  else if (level === 1) text = 'Steady hiss. No carrier here.'
  else if (r.mode !== millcross.mode) text = 'Distorted carrier. Try a different mode.'
  else if (r.khz < 146500) text = 'Short repeating pulses. An automated beacon, no voice.'
  else if (!readable) text = '… light … here … [static] … over. Center the signal.'
  return { level, muted, readable, text }
}
