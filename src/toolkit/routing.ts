// Some work requests need several settings before the crew can act.
// Each pair describes a job on the sheet and the resource to assign.
type Assignment = [need:string,resource:string]
export const sheets:Record<string,{field:Assignment[],teach:Assignment[]}> = {
  licensing:{
    field:[['Ordinary FCC grant term','10 years'],['Late renewal window','2 years'],['Entry class','Technician'],
      ['Land station in Minnesota','FCC rules'],['Land station in Ontario','Canadian rules']],
    teach:[['Automatic call assignment','Sequential'],['Request a specific eligible call','Vanity'],['Directory details to maintain','Name, mailing address and email']],
  },
  'public-service':{
    field:[['Volunteer amateur emergency group','ARES'],['Registered civil defense service','RACES'],['Routine drill rules','Normal Part 97 restrictions']],
    teach:[['Immediate danger and normal systems unavailable','Essential emergency communications'],['Station directing check-ins','Net control'],['Formal text','Preserve exact wording']],
  },
  'unusual-paths':{
    field:[['Six-metre skip with patchy E-layer ionization','Sporadic E'],['Rough polar reflections','Auroral scatter']],
    teach:[['Brief ionized trails','Meteor scatter'],['Persistent VHF during inversion','Tropospheric ducting']],
  },
  connections:{
    field:[['Power source','Check polarity, volts and available amps'],['Voice input','Match microphone pinout'],['Inline bridge input','Transmitter output']],
    teach:[['Decoder audio input','Receiver audio out'],['Audio modulation input','Computer audio out'],['Transmit control','Keying interface']],
  },
  controls:{
    field:[['Steady the received level','AGC'],['Check for activity on saved channels','Scan memories'],['Unmute weak audio','Lower squelch']],
    teach:[['Reject adjacent energy','Narrow the filter'],['Stop voice overdrive','Reduce microphone gain'],['Return to a saved frequency','Recall memory']],
  },
  components:{
    field:[['Couple changing magnetic fields','Transformer'],['Stabilize voltage','Regulator'],['Combine devices on one chip','Integrated circuit']],
    teach:[['Switch isolated contacts electrically','Relay'],['Show power present','Indicator'],['Read a voltage value','Meter']],
  },
  equipment:{
    field:[['Listen only','Receiver'],['Listen and call back','Transceiver'],['Increase transmitter output','Power amplifier']],
    teach:[['Translate the working band','Transverter'],['Switch to transmit','PTT'],['Add information to a carrier','Modulator']],
  },
  satellite:{
    field:[['Predict a low Earth orbit pass','Local position and orbital data'],['Recover spacecraft health','Beacon telemetry'],['Hear the spacecraft','Downlink']],
    teach:[['Send toward the spacecraft','Uplink'],['Set the transmitter mode','Follow the published pass plan'],['Tune for approach','Raise receive frequency']],
  },
  activities:{
    field:[['Locate an interfering source','Direction finding'],['Link distant voice nodes','Internet linking']],
    teach:[['Identify a geographic area','Grid locator'],['Score short exchanges','Contest log']],
  },
  digital:{
    field:[['Key a carrier for Morse','CW'],['Shift carrier phase','PSK'],['Carry digital voice in time slots','DMR'],['Identify an analog fast-scan picture','NTSC']],
    teach:[['Route packets through neighboring nodes','Broadband-Hamnet mesh'],['Make short timed weak-signal contacts','FT8 in WSJT-X'],['Detect a damaged packet','Checksum'],['Ask for retransmission','ARQ']],
  },
  antennas:{
    field:[['Concentrate gain toward a target','Directional beam'],['Shorten a resonant whip','Loading coil'],['Reach a broadside station','Horizontal dipole across the path']],
    teach:[['Raise the resonant frequency','Shorten the radiator'],['Match upright mobiles','Vertical polarization'],['Favor one direction','Yagi beam']],
  },
  exposure:{
    field:[['RF energy hazard','Nonionizing heating'],['Two minutes on in ten','20 percent duty'],['Check public access','Uncontrolled exposure limits']],
    teach:[['Four minutes on in ten','40 percent duty'],['Higher antenna gain','Reevaluate exposure'],['Public access inside unsafe zone','Keep transmitter off']],
  },
}

export function resources(rows:Assignment[]) {
  return rows.map(row=>row[1]).sort()
}

export function ready(rows:Assignment[],settings:string[]) {
  return rows.every(([,resource],i)=>settings[i]===resource)
}
