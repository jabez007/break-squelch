import type { Assessment } from './network.ts'

export function explain(s: Pick<Assessment,'station' | 'via' | 'reason'>) {
  switch (s.reason) {
    case 'simplex-only': return 'Riverbend is monitoring simplex only. Try direct or wait for the next watch.'
    case 'quiet': return s.station + ' is off watch. Advance to the next window.'
    case 'input': return 'This is the repeater input. The relay sends replies on its output.'
    case 'detuned': return 'Between channels. Center the dial on a station frequency.'
    case 'offline': return 'No carrier from Alder. Check the repeater controller at the ridge.'
    case 'mode': return 'The signal is frequency modulated. The AM detector distorts the audio.'
    case 'remote': return 'The link between Alder and Riverbend is too weak.'
    case 'weak-rx': return 'Below the receiver threshold. Check the ridge profile and antenna placement.'
    case 'muted': return 'Squelch is above the incoming signal. The receiver stays muted.'
    case 'weak-tx': return 'You can hear them, but your signal is too weak at the other end.'
    case 'offset': return offsetReport(s.via)
    case 'tone': return 'The input frequency is right. The access tone does not match the service plate.'
    case 'contact': return s.station + ' replies, “We copy you' + (s.via ? ' through Alder' : ' direct') + '. Over.”'
  }
}

function offsetReport(via: boolean) {
  return via ? 'Your transmit frequency misses the repeater input.' : 'Simplex uses the same frequency in both directions.'
}
