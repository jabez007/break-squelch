// Simulated local minutes since midnight on the player's first day at Northlight.
export const arrival = 18 * 60 + 40
export const firstCall = arrival + 10
const interval = 30
const watches = {
  Millcross: { first:firstCall, duration:10 },
  Riverbend: { first:0, duration:12 },
}
type Station = keyof typeof watches

export function scheduled(station: Station, minute: number) {
  const {first,duration} = watches[station]
  return minute >= first && (minute - first) % interval < duration
}

// Riverbend switches off the relay receiver for one watch to conserve its battery.
const simplexWatch = { first:watches.Riverbend.first + 3 * interval, period:4 * interval }

export function simplexOnly(minute: number) {
  const {first,period} = simplexWatch
  return minute >= first && (minute - first) % period < watches.Riverbend.duration
}

export function simplexWindowText() {
  const {first,period} = simplexWatch
  return 'Every ' + period / 60 + ' hours starting at ' + clockTime(first) + ', Riverbend listens on simplex only.'
}

export function nextWindow(station: Station, minute: number) {
  const {first} = watches[station]
  if (minute < first) return first
  return minute + interval - (minute - first) % interval
}

export function windowText(station: Station) {
  const {first,duration} = watches[station]
  const times = []
  for (let start = first % interval; start < 60; start += interval) {
    times.push(':' + String(start).padStart(2,'0'))
  }
  return duration + ' minutes at ' + times.join(' and ')
}

export function onAir(minute: number) {
  return scheduled('Millcross',minute)
}

export function nextChange(minute: number) {
  const next = nextWindow('Millcross',minute)
  return onAir(minute) ? next - interval + watches.Millcross.duration : next
}

export function clockTime(minute: number) {
  const hour = String(Math.floor(minute / 60) % 24).padStart(2, '0')
  return hour + ':' + String(minute % 60).padStart(2, '0') + ' local'
}

export function localTime(minute: number) {
  const day = Math.floor(minute / 1440) + 1
  return 'Day ' + day + ' · ' + clockTime(minute)
}
