# Technician coverage, Element 2, 2026 to 2030

This audit compares [development at 73cada1](https://github.com/jabez007/break-squelch/tree/73cada1) with Standing Watch. The [NCVEC release](https://ncvec.org/index.php/2026-2030-technician-question-pool) applies July 1, 2026 through June 30, 2030. The [bank](../src/technician/pool.ts) includes the February 19 corrections to T1C01, T5A05, T7A09 and T0A10. It includes all 409 public-domain items. The [three original diagrams](../src/technician) accompany every figure prompt, including T6A09.

## How to read the audit

Each row follows one syllabus clause. The concept ID stays with the skill if NCVEC renumbers the group. A clause can list several subskills. **Every subskill beyond the named activity remains a practical gap.** For example, the Doppler exercise gives no evidence of uplink operation, spin fading or orbital prediction. The checkpoint shows specific observations under the group. It never awards a whole row or group.

Each group links to the [offline explanations](../src/technician/references.ts) by key. The group heading gives the [practice item range](../src/technician/pool.ts). In the checkpoint, use the group reference for exposure, try an exam without help and review missed items after grading. A correct answer samples recall of that item only. A group summary can omit details. Where there is no named task, a focused explanation, independent application and changed-context retrieval for the full objective remain open. Some syllabus topics have no direct question.

The first column is a stable internal key. The [US operating plan](../src/technician/privileges.ts), [station inspection](../src/watchBench.ts), [net](../src/watch.ts) and [evidence view](../src/technician/readiness.ts) are the new practice paths. The remaining columns give the NCVEC objective, the teaching encounter, what to try without hints and where to return. Watch and drill denote new work. Other named encounters were present at baseline.

### T1A · T1A01 to T1A11

The FCC regulates US amateur stations under Part 97. The service develops radio skills and offers voluntary public service. Never cause willful interference. Local coordinators recommend repeater pairs. A beacon transmits a signal so others can observe propagation and reception. Use clear phonetics for identification. See §§97.1, 3, 101 and 203.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.service` | Purpose and permissible use of the Amateur Radio Service | Group reference | Recall only | Practical gap |
| `tech.grants` | Operator/primary station license grant | Group reference | Recall only | Practical gap |
| `tech.definitions` | Meanings of basic terms used in FCC rules | Group reference | Recall only | Practical gap |
| `tech.interference` | Interference | Group reference | Recall only | Practical gap |
| `tech.races` | RACES rules | Group reference | Recall only | Practical gap |
| `tech.phonetics` | Phonetics | Group reference | Recall only | Practical gap |
| `tech.coordination` | Frequency Coordinator | Group reference | Recall only | Practical gap |
| `tech.beacon` | Beacon | Group reference | Recall only | Practical gap |

### T1B · T1B01 to T1B12

Fit the entire signal inside your privileges. Where secondary, yield to primary users. US Technician HF examples include CW in 7.025 to 7.125 MHz and SSB phone in 28.300 to 28.500 MHz. Use the minimum necessary power, at most 200 W PEP on Technician HF. Check §§97.301, 305, 307 and 313 before operating.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.allocation` | Frequency allocations | US operating plan | Place a US Technician voice signal on 10 m | Move to 40 m for CW |
| `tech.emissions` | Emission modes | US operating plan | Set USB for the voice plan | Choose CW for the Morse plan |
| `tech.sharing` | Spectrum sharing | Group reference | Recall only | Practical gap |
| `tech.band-edge` | Transmissions near band edges | US operating plan | Inspect the upper edge of the occupied signal | Keep a centered CW signal in bounds |
| `tech.iss` | Contacting the International Space Station | Group reference | Recall only | Practical gap |
| `tech.power-limit` | Power output | US operating plan | Plan 10 W instead of 250 W PEP | Apply the HF ceiling on another band |

### T1C · T1C01 to T1C11

Look up the actual grant in the FCC database. Passing a test alone grants no privileges. New licenses are Technician, General or Amateur Extra. Maintain current contact information. The normal term is ten years with two years for late renewal, during which an expired grant gives no operating authority. Check international restrictions. See §§97.17 to 23 and 111.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.licensing` | Licensing: classes, sequential and vanity call sign systems, places where the Amateur Radio Service is regulated by the FCC, name and address on FCC license database, term, renewal, grace period, maintaining mailing address | Group reference | Recall only | Practical gap |
| `tech.international` | International communications | Group reference | Recall only | Practical gap |

### T1D · T1D01 to T1D12

Routine broadcasting, business traffic and messages encoded to hide meaning are generally prohibited. Occasional offers of amateur equipment are allowed when incidental to amateur activity. Check the narrow exceptions in §§97.111 and 113.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.permitted-transmissions` | Authorized and prohibited transmissions | Group reference | Recall only | Practical gap |
| `tech.equipment-sale` | Sale of equipment | Group reference | Recall only | Practical gap |

### T1E · T1E01 to T1E11

The station licensee designates a qualified control operator. That operator must ensure correct operation within their privileges. The control point is where the operator controls the station. Remote control still involves an operator. Automatic control is allowed only in specific circumstances. See §§97.103 to 109.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.operator` | Control operator: eligibility, designating, privileges, duties, location, required | US operating plan | Designate the licensed Technician | Remote and automatic control remain open |
| `tech.control-point` | Control point | Group reference | Recall only | Practical gap |
| `tech.control-mode` | Control types: automatic, remote | Group reference | Recall only | Practical gap |

### T1F · T1F01 to T1F11

US amateur stations generally send their FCC assigned call sign at the end of each communication and at least every ten minutes during it. A tactical name alone does not count. Third-party traffic has separate restrictions, especially across borders. See §§97.115, 97.117, 97.119 and 97.205.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.legal-id` | Station identification | US operating plan | Schedule the assigned call during and at the end of a 12 minute contact | Compare with the fictional Northlight ID |
| `tech.repeaters` | Repeaters | Group reference | Recall only | Practical gap |
| `tech.third-party` | Third-party communications | Group reference | Recall only | Practical gap |
| `tech.club` | Club stations | Group reference | Recall only | Practical gap |
| `tech.inspection` | FCC inspection | Group reference | Recall only | Practical gap |

### T2A · T2A01 to T2A11

Listen, ask if the frequency is in use, then listen again. Give your call when calling or testing. A band plan coordinates voluntary use inside legal limits. Simplex shares a channel. A repeater offset is the transmit frequency minus the receive frequency.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.calling` | Station operation: choosing an operating frequency, calling another station, test transmissions | First Contact reply | Select a live channel and identify at check-in | Lead the second shift |
| `tech.band-plan` | Band plans: calling frequencies, repeater offsets | Group reference | Recall only | Practical gap |

### T2B · T2B01 to T2B14

Reverse listens on the repeater input. CTCSS is a continuous access tone. DTMF sends pairs of tones for commands. Neither provides privacy. DMR uses parameters including a color code and talkgroup. QRM means interference and QSY means change frequency.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.vhf-operation` | VHF/UHF operating practices: FM repeater, simplex, reverse splits | Regional path display | Reach Riverbend with offset or simplex | Use a different route on watch |
| `tech.access-tone` | Access tones: CTCSS, DTMF | Alder plate | Establish a repeated call | Restore access after a simplex watch |
| `tech.dmr` | DMR operation | Group reference | Recall only | Practical gap |
| `tech.troubleshooting` | Resolving operating problems | Regional radio reports | Clear mute or TX mismatch | Handle a failed net call |
| `tech.q-signals` | Q signals | Group reference | Recall only | Practical gap |

### T2C · T2C01 to T2C12

Net control calls stations and directs traffic. Check in as requested, wait for recognition and give urgent traffic priority. Copy exactly, check the word count, spell unusual words phonetically and obtain acknowledgment. ARES is a volunteer organization. RACES operates under civil defense rules. Practice does not suspend Part 97. See §§97.403 to 407.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.public-service` | Public service: emergency operations, applicability of FCC rules, RACES and ARES, net and traffic procedures, operating restrictions during emergencies, use of phonetics in message handling | Traffic desk copies | Direct the net, order traffic and confirm a relay | Reverse the exercise with changed traffic |

### T3A · T3A01 to T3A12

A reflected path can reinforce or cancel the direct wave. Move the antenna to change the path difference. Match polarization on VHF. Foliage can attenuate UHF and moving reflectors cause fading.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.path-effects` | Radio wave characteristics: how a radio signal travels, fading, multipath, polarization, wavelength vs absorption | Group reference | Recall only | Practical gap |
| `tech.orientation` | Antenna orientation | Group reference | Recall only | Practical gap |

### T3B · T3B01 to T3B12

An electromagnetic wave has electric and magnetic fields. In air it travels about 300 million metres per second. Wavelength in metres is about 300 divided by frequency in MHz. HF spans 3 to 30 MHz, VHF 30 to 300 and UHF 300 to 3000.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.wave-properties` | Electromagnetic wave properties: wavelength vs frequency, nature and velocity of electromagnetic waves, relationship of wavelength and frequency | Group reference | Recall only | Practical gap |
| `tech.spectrum` | Electromagnetic Spectrum Definitions: UHF, VHF, HF | Group reference | Recall only | Practical gap |

### T3C · T3C01 to T3C11

Terrain can block line of sight. Atmospheric refraction can extend the radio horizon. Temperature inversions can duct VHF. Sporadic E can return six metre signals. Meteors leave brief ionized trails. Auroral scatter can sound rough. F region paths often carry HF far beyond the horizon.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.unusual-paths` | Propagation modes: sporadic E, meteor scatter, auroral propagation, tropospheric ducting | Group reference | Recall only | Practical gap |
| `tech.skip` | F region skip | Group reference | Recall only | Practical gap |
| `tech.horizon` | Line of sight and radio horizon | Regional terrain profile | Compare direct and relay readings | Select a viable watch link |

### T4A · T4A01 to T4A12

Match supply voltage, polarity and current capacity. Short heavy DC leads reduce voltage drop. Put an appropriately rated inline meter between the transmitter and load. Use the correct mic pinout. Digital operation may need audio in both directions and transmit control. RF bonding favors short wide conductors.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.connections` | Station setup: connecting a microphone, RF power meter, a power source, a computer, digital equipment, an SWR meter | Northlight receiver and microphone | Place a test load at each port on watch | Change the fault in drill mode |
| `tech.bonding` | RF grounding | Group reference | Recall only | Practical gap |
| `tech.mobile` | Mobile radio installation | Group reference | Recall only | Practical gap |

### T4B · T4B01 to T4B11

Squelch mutes weak audio. A narrower filter rejects nearby signals but can cut speech. AGC steadies level, a noise blanker targets pulses and RIT shifts only reception. Excess microphone gain distorts. Memories save settings for scanning. A DMR code plug stores channels and talkgroups.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.controls` | Operating controls: frequency tuning, use of filters, squelch function, AGC, memory channels, noise blanker, microphone gain, receiver incremental tuning (RIT), bandwidth selection, scanning function | Receiver tuning | Find a watch partner with working squelch | Retune across shifts |
| `tech.digital-setup` | Digital transceiver configuration | Bellweather frame report | Set a data rate and verify the frame | Dock check changes the interference source |
| `tech.code-plug` | DMR code plugs and talk groups | Group reference | Recall only | Practical gap |

### T5A · T5A01 to T5A11

Voltage is a potential difference in volts. Current is charge flow in amperes. Resistance opposes current. Conductors pass charge more readily than insulators. DC flows in one direction. AC reverses periodically.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.current-voltage` | Current and voltage: terminology and units, conductors and insulators, alternating and direct current | First Contact voltage probe | Locate the controller return fault | Practice supply |

### T5B · T5B01 to T5B13

One ampere is 1000 mA. One MHz is 1000 kHz. For power ratios, dB = 10 log10(output/input). Doubling power adds about 3 dB. A tenfold drop loses 10 dB.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.units` | Math for electronics: conversion of electrical units, decibels | Group reference | Recall only | Practical gap |

### T5C · T5C01 to T5C12

Capacitance in farads describes electric charge storage. Inductance in henries opposes changes in current. Impedance in ohms includes both resistance and reactance. RF is radio frequency, measured in hertz. For DC, watts = volts × amperes.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.energy-storage` | Capacitance and inductance terminology and units | Group reference | Recall only | Practical gap |
| `tech.rf` | Radio frequency definition and units | Group reference | Recall only | Practical gap |
| `tech.impedance` | Impedance definition and units | Group reference | Recall only | Practical gap |
| `tech.power` | Calculating power | DC bench and watch load label | Check the simulated supply rating | Recalculate with the drill load |

### T5D · T5D01 to T5D14

V = I × R. A 6 ohm resistor across 12 V draws 2 A. Series elements share current and their voltage drops add. Parallel branches share voltage and their currents add.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.ohm` | Ohm’s Law | Workbench resistance prediction | Change the load and compare readings | No independent calculation scored |
| `tech.topology` | Series and parallel circuits | Group reference | Recall only | Practical gap |

### T6A · T6A01 to T6A11

A resistor limits current. A potentiometer varies a division of voltage. Capacitors store energy in an electric field and coils in a magnetic field. Switches route current. Fuses interrupt excessive current. Only charge batteries designed for recharging.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.resistors` | Fixed and variable resistors | Group reference | Recall only | Practical gap |
| `tech.capacitors` | Capacitors | Group reference | Recall only | Practical gap |
| `tech.inductors` | Inductors | Group reference | Recall only | Practical gap |
| `tech.fuses` | Fuses | Northlight fuse fault | Protect the watch supply | Repeat with a different load |
| `tech.switches` | Switches | Bench isolation switch | Remove power before changing the feed | Controller repair |
| `tech.batteries` | Batteries | Watch battery inspection | Reject the damaged pack | Repeat the power check |

### T6B · T6B01 to T6B12

A diode conducts mainly one way. The band usually marks the cathode. An LED emits light with forward current. A transistor can use a small input to control a larger output. Gain compares output to input.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.semiconductors` | Semiconductors: basic principles and applications of solid-state devices, diodes and transistors | Group reference | Recall only | Practical gap |
| `tech.gain` | Gain | Group reference | Recall only | Practical gap |

### T6C · T6C01 to T6C12

A schematic shows connections rather than physical placement. Dots join wires. Zigzags represent resistors, two plates a capacitor, loops an inductor and alternating long and short lines a battery. An emitter arrow identifies a bipolar transistor.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.schematic` | Circuit diagrams: use of term schematic, basic structure | Group reference | Recall only | Practical gap |
| `tech.symbols` | Schematic symbols of basic components | Group reference | Recall only | Practical gap |

### T6D · T6D01 to T6D11

Rectifiers convert AC to pulsating DC. A regulator stabilizes output. A relay switches contacts electrically. A transformer couples changing magnetic fields between windings. Meters measure and LEDs indicate. An integrated circuit combines devices. A coil and capacitor can resonate. Shielding reduces coupling.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.components` | Component functions: rectifiers, relays, voltage regulators, meters, indicators, integrated circuits, transformers | Alder relay | Diagnose the unpowered relay | No independent regulator or transformer task |
| `tech.resonance` | Resonant circuit | Group reference | Recall only | Practical gap |
| `tech.shielding` | Shielding | Group reference | Recall only | Practical gap |

### T7A · T7A01 to T7A11

Sensitivity describes detection of weak signals. Selectivity separates nearby signals. A mixer translates frequency using an oscillator. A VFO tunes it. A transverter changes bands. A preamp boosts received signals and an amplifier can increase transmit power. PTT keys a transceiver. Modulation carries information.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.equipment` | Station equipment: receivers, transceivers, transmitter amplifiers, RF preamplifiers, transverters | Group reference | Recall only | Practical gap |
| `tech.receiver` | Basic radio circuit concepts and terminology: sensitivity, selectivity, mixers, oscillators, Push-To-Talk (PTT), VFO, modulation | Regional signal meter | Recover a weak or muted link | Watch check-ins |

### T7B · T7B01 to T7B11

A strong local source may overload a receiver. Compare levels while changing one variable. Reduce gain to test overload. Reduce mic gain for overdrive. Check your own station before tracing other interference. Ferrites can reduce RF on leads.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.interference-cures` | Symptoms, causes, and cures of common transmitter and receiver problems: overload and overdrive, distortion, interference and consumer electronics, RF feedback | Bellweather converter | Measure, change one setting and verify | Dock light or pickup |

### T7C · T7C01 to T7C11

Compare a transmitter into a rated nonradiating dummy load with the complete system. Then terminate the far end of the line with that load. A mismatch that remains points to the line or connectors. High SWR can trigger power reduction. Loss heats the line and can hide a mismatch.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.swr` | Antenna and transmission line measurements and troubleshooting: measuring SWR, effects of high SWR, causes of feed line failures | Watch bridge | Predict, compare the ports, repair and retest | Drill changes the fault location |
| `tech.coax` | Basic coaxial cable characteristics | Watch line test | Distinguish a damaged feeder from a bad termination | Drill termination |
| `tech.dummy-load` | Use of dummy loads when testing | Watch bridge | Select near and far load tests | Retest a second fault |

### T7D · T7D01 to T7D11

Measure voltage across a component and current in series using the correct range and jack. Remove power and safely discharge stored energy before resistance checks. Electronics solder uses suitable noncorrosive flux. A poor joint may be intermittent.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.meters` | Using basic test instruments: voltmeter, ammeter, and ohmmeter | First Contact probes | Find the open lead at Larch | Alder return |
| `tech.soldering` | Soldering | Group reference | Recall only | Practical gap |

### T8A · T8A01 to T8A12

CW occupies little bandwidth. SSB suppresses the carrier and one sideband, concentrating speech power in about 2 to 3 kHz. USB is conventional on VHF. FM uses more bandwidth and is common on repeaters and VHF packet. Fast-scan television needs much more spectrum.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.modulation` | Basic characteristics of FM and SSB | Receiver modes | Tune FM to reach an operator | Watch check-ins |
| `tech.bandwidth` | Bandwidth of various modulation modes: CW, SSB, FM, fast-scan TV | US operating plan | Compare USB and CW occupied intervals | FM and TV widths remain open |
| `tech.sideband` | Choice of emission type: selection of USB vs LSB, use of SSB for weak signal work, use of FM for VHF packet and repeaters | Group reference | Recall only | Practical gap |

### T8B · T8B01 to T8B12

LEO means low Earth orbit. Orbital data and your location predict visibility. A beacon can carry telemetry. Receive the downlink first. Doppler raises the approaching frequency and lowers it on departure. Use the specified uplink mode and minimum necessary power. Rotation can cause fading.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.satellite` | Amateur satellite operation: Doppler shift, basic orbits, operating protocols, modulation mode selection, transmitter power considerations, telemetry, satellite tracking programs, beacons, uplink and downlink mode definitions, spin fading, definition of “LEO”, setting uplink power | Recorded pass | Retune for both Doppler signs | Replay the pass |

### T8C · T8C01 to T8C11

Turn a directional antenna to find a signal bearing. A grid locator describes an area. Contests exchange short reports. Internet links can carry voice between radio nodes. A network connection does not grant transmitting privileges.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.activities` | Operating activities: radio direction finding, contests, linking over the internet, exchanging grid locators | Group reference | Recall only | Practical gap |

### T8D · T8D01 to T8D12

Packet carries addressed data with error detection. ARQ asks for another copy. Forward error correction adds redundancy. APRS can report position. PSK changes phase. DMR carries digital voice. FT8 exchanges short timed messages. CW keys a carrier. NTSC is an analog TV standard. Microwave mesh nodes can route data.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.digital` | Non-voice and digital communications: image signals and definition of NTSC, CW, packet radio, PSK, APRS, error detection and correction, amateur radio networking, DMR, WSJT modes, Broadband-Hamnet | Bellweather packet | Select rate and verify checksum | Recover the dock test frame |

### T9A · T9A01 to T9A11

Match polarization. Gain concentrates energy in some directions. A horizontal dipole radiates most strongly broadside. A beam favors a direction. A mobile whip uses a suitable counterpoise. A loading coil shortens a resonant antenna physically. A quarter wave is roughly 75 divided by MHz in metres.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.antennas` | Antennas: vertical and horizontal polarization, concept of antenna gain, definition and types of beam antennas, antenna loading, common portable and mobile antennas, relationships between resonant length and frequency, dipole pattern | Regional rig | Compare placement and select a viable antenna | Maintain a second watch path |

### T9B · T9B01 to T9B12

Common radio coax has a 50 ohm characteristic impedance. For a resistive load, SWR is the larger of load/line and line/load. A tuner can match the radio while the line remains mismatched. Coax loss generally rises with frequency. Select rated connectors and protect joints from moisture.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.line-loss` | Feed lines: types, attenuation vs frequency, selecting | Group reference | Recall only | Practical gap |
| `tech.matching` | SWR concepts | Watch bridge | Compare 50 ohm line and resistive loads | Different load in drill |
| `tech.tuner` | Antenna tuners (couplers) | Group reference | Recall only | Practical gap |
| `tech.connectors` | RF Connectors: selecting, weather protection | Group reference | Recall only | Practical gap |

### T0A · T0A01 to T0A12

Isolate power and account for stored charge. Use rated overcurrent protection near the source. Never bypass a fuse. A shorted battery can deliver dangerous current. Use compatible protected packs and chargers. Follow electrical codes for grounding, bonding and lightning protection.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.electrical` | Power circuits and hazards: hazardous voltages, fuses and circuit breakers, grounding, electrical code compliance | Bench isolation | Choose suitable protection and power | Drill supply |
| `tech.lightning` | Lightning protection | Group reference | Recall only | Practical gap |
| `tech.battery-safety` | Battery safety | Watch inspection | Isolate the damaged pack | Practice inspection |

### T0B · T0B01 to T0B11

Keep antennas and their entire possible fall path clear of power lines. Never attach them to utility poles. Tower work requires qualified help, fall protection, suitable supports, grounding and compliance with local codes. Do not climb alone.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.installation` | Antenna safety: tower safety and grounding, installing antennas, antenna supports | Watch fall zone | Choose the surveyed mast site | Recheck the site on drill |

### T0C · T0C01 to T0C13

RF is nonionizing but can heat tissue and cause burns. Duty cycle is transmit time divided by the averaging interval. Evaluate power, gain, frequency, distance, access and time. Reassess changes. Keep people outside restricted areas. See §§97.13 and 1.1310.

| Concept | Syllabus objective | Encounter | Independent opportunity | Reinforcement or gap |
| --- | --- | --- | --- | --- |
| `tech.exposure` | RF hazards: radiation exposure, proximity to antennas, recognized safe power levels, radiation types, duty cycle | Watch site card | Plan access and transmit duty | Reassess a changed drill duty limit |

## What remains

Of 92 clauses, 38 have at least a partial activity. The other 54 lack a dedicated practical task. The US planning cases cover two small examples only. Prioritize a bounded Technician follow-up before claiming full practical coverage. Start with third-party and emergency decisions, then add a schematic-to-meter fault and a battery and tower safety review with a qualified instructor. Assess delayed retrieval on different examples. Keep these separate from the HF campaign. Other reference-only rows remain open. Even where a task exists, observations do not establish licensing readiness.

The [exam builder](../src/technician/exam.ts) uses the syllabus allocation of 6, 3, 3, 2, 4, 4, 4, 4, 2 and 3 questions in T1 through T9 then T0 order. Each form takes one item per group. [47 CFR §97.503](https://www.law.cornell.edu/cfr/text/47/97.503) sets 26 correct out of 35. Forms cycle each group before repeating. The scored result and selected answers stay separate from operating records. Use the current pool for its stated dates only.

Check real operations against [FCC Part 97](https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-97), including [beacons](https://www.law.cornell.edu/cfr/text/47/97.3), [third-party traffic](https://www.law.cornell.edu/cfr/text/47/97.115), [operator duties](https://www.law.cornell.edu/cfr/text/47/97.105), [identification](https://www.law.cornell.edu/cfr/text/47/97.119), [bands](https://www.law.cornell.edu/cfr/text/47/97.301), [emissions](https://www.law.cornell.edu/cfr/text/47/97.305), [power limits](https://www.law.cornell.edu/cfr/text/47/97.313) and [RF exposure](https://www.law.cornell.edu/cfr/text/47/97.13). The [ARRL exposure calculator](https://www.arrl.org/rf-exposure-calculator) illustrates variables omitted from the fictional site card. Consult current codes and qualified help for actual installations.
