// Isolated 12 V trainer. The coil has 60 ohms resistance. F1 and the
// return strap have negligible resistance when intact.
export const parts = ['Fuse', 'Coil', 'Return'] as const
export const points = ['Supply', 'Coil in', 'Coil out', 'Negative']
export type Repair = {probe:number} | {diagnose:typeof parts[number]} | 'power' | 'fit' | 'guide'
export function newController() {
  return {
    on:true, diagnosed:false, fixed:false, measured:[false,false,false,false],
    guided:false, missed:false, message:'',
  }
}
export type Controller = ReturnType<typeof newController>

export function circuit(c: Controller) {
  const supply = c.on ? 12 : 0
  const low = c.fixed ? 0 : supply
  return { volts:[supply, supply, low, 0], amps:(supply - low) / 60 }
}

function diagnose(c: Controller, part: typeof parts[number]): Controller {
  if (c.diagnosed) return c
  const i = parts.indexOf(part)
  if (!c.on || !c.measured[i] || !c.measured[i+1]) {
    return {...c, missed:true, message:'The diagnosis needs two live readings across that part.'}
  }
  const { volts } = circuit(c)
  if (volts[i] === volts[i+1]) {
    return {...c, missed:true, message:'Both terminals are at the same potential. There is no drop across that part.'}
  }
  return {...c, diagnosed:true, message:'The return is open. Isolate the supply before fitting the spare strap.'}
}

export function repair(c: Controller, action: Repair): Controller {
  if (typeof action === 'object') {
    if ('diagnose' in action) return diagnose(c, action.diagnose)
    if (!points[action.probe]) return c
    const measured = c.measured.map((seen,i) => seen || (i === action.probe && c.on))
    return {...c, measured, message:points[action.probe] + ' reads ' + circuit(c).volts[action.probe] + ' V.'}
  }
  if (action === 'guide') return c.diagnosed ? c : {...c, guided:true}
  if (action === 'power') return {...c, on:!c.on, measured:[false,false,false,false], message:''}
  if (!c.diagnosed || c.fixed) return c
  if (c.on) return {...c, message:'Switch the controller off first.'}
  return {...c, fixed:true, message:'Replacement strap fitted. Restore power to check coil current.'}
}
