// Simulated local minutes since midnight on the player's first day at Northlight.
export const arrival = 18 * 60 + 40
export const firstCall = arrival + 10
const interval = 30
const duration = 10

export function onAir(minute: number) {
  return minute >= firstCall && (minute - firstCall) % interval < duration
}

export function nextChange(minute: number) {
  if (minute < firstCall) return firstCall
  const start = minute - (minute - firstCall) % interval
  return start + (onAir(minute) ? duration : interval)
}

export function clockTime(minute: number) {
  const hour = String(Math.floor(minute / 60) % 24).padStart(2, '0')
  return hour + ':' + String(minute % 60).padStart(2, '0') + ' local'
}

export function localTime(minute: number) {
  const day = Math.floor(minute / 1440) + 1
  return 'Day ' + day + ' · ' + clockTime(minute)
}
