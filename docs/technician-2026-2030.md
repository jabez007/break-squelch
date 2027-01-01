# Technician coverage, Element 2, 2026 to 2030

The [NCVEC syllabus and pool](https://ncvec.org/index.php/2026-2030-technician-question-pool) apply July 1, 2026 through June 30, 2030. The [bank](../src/technician/pool.ts) includes 409 public-domain items and the February 19, 2026 corrections to T1C01, T5A05, T7A09 and T0A10. The [practice exam](../src/technician/PracticeExam.vue) includes all three diagrams.

## Reading the matrix

[Standing Watch at fb070fe](https://github.com/jabez007/break-squelch/blob/fb070fe/docs/technician-2026-2030.md) integrated [traffic](../src/trafficPractice.ts), [Bellweather](../src/echoPractice.ts), [watch duties](../src/watch.ts) and [US plans](../src/technician/privileges.ts). Its 38 named activities count even narrow encounters, such as changing receiver mode. The other 54 clauses had only reference or exam paths. The baseline column preserves this distinction. The 92 rows follow the semicolon boundaries in the official syllabus across all 35 groups. A row can include several related skills.

In the Operator's Toolkit choose the named request on the club duty sheet. Each link points to its explanation, original situation and teaching variant. The [field reference](../src/technician/references.ts) above each table supplies background. In the game, **Read bench note** gives guidance. For an independent attempt, make a recommendation without consulting the note or receiving corrective feedback. Rows marked **+ sheet** also require [assignments](../src/toolkit/routing.ts) such as matching digital modes to traffic. The status describes the learning activity. Many clauses include subskills beyond the situations tested here.

| Status | Clauses | Meaning |
| --- | ---: | --- |
| Covered by an activity | 55 | A reference, an independent decision and a changed application exist at the scope of the named situations. |
| Review | 37 | The same activities exist. Regulatory, emergency, installation and safety content awaits qualified review. |
| Partial | 0 | No row lacks one of those three steps. |
| Absent | 0 | No syllabus clause lacks an activity. |

These counts describe paths through the game. A correct decision samples part of a clause. It cannot certify every subskill or show that someone can perform the task on real equipment. Multiple choices allow guessing. The checkpoint reports the specific activity. **Help a trainee** changes the situation. Opening the workshop leaves the clock alone. Starting a new attempt at least 24 real hours after the last filing gives a delayed retrieval opportunity. A quick repeat cannot upgrade an assisted result for that version. The exam contributes no gameplay evidence.

## Additional instrument practice

| Instrument | Concepts exercised | Independent check | New application |
| --- | --- | --- | --- |
| [Quarry load bank](../src/toolkit/LoadBank.vue) | tech.schematic, tech.meters, tech.topology, tech.ohm, tech.power | Isolate the series open, verify total current and calculate power | Diagnose a missing parallel branch with Ben |
| Switching and indicator experiments | tech.energy-storage, tech.capacitors, tech.inductors, tech.semiconductors, tech.gain | Predict a change before sampling the step or changing LED drive | Vary the limiter or timing. Experiments give no automatic credit. |
| [Riverbend sweep](../src/toolkit/Analyzer.vue) | tech.antennas, tech.orientation, tech.impedance, tech.swr, tech.line-loss, tech.matching | Interpret reactance, delivered power and a misleading bridge reading | Change the receiving polarization and target frequency |
| [Northlight filters](../src/toolkit/Filter.vue) | tech.controls, tech.receiver, tech.sideband, tech.bandwidth, tech.digital | Isolate speech and explain the interfering carrier | Pass a wider packet without clipping and verify its checksum |

The three filed orders report one observation each under T7D, T9B or T4B per variant. The individual requests below supply narrower practice. No order awards all related IDs.

### T1A · T1A01 to T1A11

The FCC regulates US amateur stations under Part 97. The service develops radio skills and offers voluntary public service. Never cause willful interference. Local coordinators recommend repeater pairs. A beacon transmits a signal so others can observe propagation and reception. Use clear phonetics for identification. See §§97.1, 3, 101 and 203.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.service` | Purpose and permissible use of the Amateur Radio Service | Gap | [Book club time](../src/toolkit/cards.ts#L14) | A shop wants to use the club rig each morning. | A dispatcher wants an unpaid volunteer. | Review |
| `tech.grants` | Operator/primary station license grant | Gap | [Issue the station key](../src/toolkit/cards.ts#L20) | A first-time applicant has a passing slip only. | A new call appears with an active grant in the FCC database. | Review |
| `tech.definitions` | Meanings of basic terms used in FCC rules | Gap | [Label the console](../src/toolkit/cards.ts#L26) | Inventory the transmitter and antenna. | The transmitter is on a hill. The operator controls it from home. | Review |
| `tech.interference` | Interference | Gap | [Clear a channel](../src/toolkit/cards.ts#L32) | A scheduled net finds a conversation in progress. | A nuisance carrier follows the crew. | Review |
| `tech.races` | RACES rules | Gap | [Check the civil defense roster](../src/toolkit/cards.ts#L38) | A volunteer has only an ARES badge. | An enrolled team wants a social chat. | Review |
| `tech.phonetics` | Phonetics | Gap | [Clear a doubtful copy](../src/toolkit/cards.ts#L44) | A weak voice gives either M or N. Send M. | A trainee copies B instead of D. Repeat D. | Review |
| `tech.coordination` | Frequency Coordinator | Gap | [Find a repeater pair](../src/toolkit/cards.ts#L50) | Two repeaters are colliding. | A builder holds a coordination letter. | Review |
| `tech.beacon` | Beacon | Gap | [Sort the unattended signals](../src/toolkit/cards.ts#L56) | A fixed ID on a known schedule fades at dusk. | A box repeats callers on another frequency. | Review |

### T1B · T1B01 to T1B12

Fit the entire signal inside your privileges. Where secondary, yield to primary users. US Technician HF examples include CW in 7.025 to 7.125 MHz and SSB phone in 28.300 to 28.500 MHz. Use the minimum necessary power, at most 200 W PEP on Technician HF. Check §§97.301, 305, 307 and 313 before operating.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.allocation` | Frequency allocations | US operating plan | [Assign the club rig](../src/toolkit/cards.ts#L62) | Set up two-metre voice in the continental US. | Book a Technician 40 m CW contact. | Review |
| `tech.emissions` | Emission modes | US operating plan | [Check the mode sheet](../src/toolkit/cards.ts#L68) | Book a 10 m voice demonstration. | Select an emission at 144.05 MHz. | Review |
| `tech.sharing` | Spectrum sharing | Gap | [Review a shared allocation](../src/toolkit/cards.ts#L74) | Primary traffic breaks into the secondary link. | A primary user reports harmful interference from the test. | Review |
| `tech.band-edge` | Transmissions near band edges | US operating plan | [Fit the signal](../src/toolkit/cards.ts#L80) | Allow 3 kHz above the 10 m USB dial. | Leave room for a 500 Hz wide CW signal above 7.025 MHz. | Review |
| `tech.iss` | Contacting the International Space Station | Gap | [Prepare a school contact](../src/toolkit/cards.ts#L86) | A class wants an amateur crew contact. | The schedule lists telemetry only. | Review |
| `tech.power-limit` | Power output | US operating plan | [Set the output ceiling](../src/toolkit/cards.ts#L92) | A clear 10 m link works at 5 W. | A 40 m CW plan calls for 300 W. | Review |

### T1C · T1C01 to T1C11

Look up the actual grant in the FCC database. Passing a test alone grants no privileges. New licenses are Technician, General or Amateur Extra. Maintain current contact information. The normal term is ten years with two years for late renewal, during which an expired grant gives no operating authority. The FCC regulates a land station in Minnesota. A visiting US operator in Ontario must follow Canadian rules. See §§97.5, 17 to 23 and 111.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.licensing` | Licensing: classes, sequential and vanity call sign systems, places where the Amateur Radio Service is regulated by the FCC, name and address on FCC license database, term, renewal, grace period, maintaining mailing address | Gap | [Update the club directory](../src/toolkit/cards.ts#L98) + sheet | The license expired last month. | A member moves and wants a different call. | Review |
| `tech.international` | International communications | Gap | [Prepare an overseas schedule](../src/toolkit/cards.ts#L104) | A foreign administration has barred contact. | A visitor wants to transmit abroad. | Review |

### T1D · T1D01 to T1D12

Routine broadcasting, business traffic and messages encoded to hide meaning are generally prohibited. Occasional offers of amateur equipment are allowed when incidental to amateur activity. Check the narrow exceptions in §§97.111 and 113.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.permitted-transmissions` | Authorized and prohibited transmissions | Gap | [Screen outgoing traffic](../src/toolkit/cards.ts#L110) | A shop offers a fee for daily dispatches. | A learner proposes a published packet format. | Review |
| `tech.equipment-sale` | Sale of equipment | Gap | [Review the swap list](../src/toolkit/cards.ts#L116) | A member is clearing one spare transceiver. | A dealer wants a weekly inventory slot. | Review |

### T1E · T1E01 to T1E11

The station licensee designates a qualified control operator. That operator must ensure correct operation within their privileges. The control point is where the operator controls the station. Remote control still involves an operator. Automatic control is allowed only in specific circumstances. See §§97.103 to 109.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.operator` | Control operator: eligibility, designating, privileges, duties, location, required | US operating plan | [Assign the control chair](../src/toolkit/cards.ts#L122) | An Extra lends a station to a solo Technician. | An unlicensed visitor wants to speak locally. | Review |
| `tech.control-point` | Control point | Gap | [Locate the duty position](../src/toolkit/cards.ts#L128) | A remote console keys a hill rig. | The remote console fails during a call. | Review |
| `tech.control-mode` | Control types: automatic, remote | Gap | [Check remote staffing](../src/toolkit/cards.ts#L134) | An operator keys via an internet console. | A repeater responds without a person at the controls. | Review |

### T1F · T1F01 to T1F11

US amateur stations generally send their FCC assigned call sign at the end of each communication and at least every ten minutes during it. A tactical name alone does not count. Third-party traffic has separate restrictions, especially across borders. See §§97.115, 97.117, 97.119 and 97.205.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.legal-id` | Station identification | US operating plan | [Mark ID times](../src/toolkit/cards.ts#L140) | A twelve-minute exchange starts now. | A short call ends with a tactical name. | Review |
| `tech.repeaters` | Repeaters | Gap | [Check the relay log](../src/toolkit/cards.ts#L146) | A caller claims a repeater ID covers everyone. | A trainee wants to rebroadcast unrelated programming. | Review |
| `tech.third-party` | Third-party communications | Gap | [Vet a visitor message](../src/toolkit/cards.ts#L152) | A domestic visitor wants to greet a local friend. | A routine overseas greeting lacks an applicable arrangement. | Review |
| `tech.club` | Club stations | Gap | [Prepare a club application](../src/toolkit/cards.ts#L158) | Three founders want a club call. | The trustee role is vacant. | Review |
| `tech.inspection` | FCC inspection | Gap | [Prepare the station file](../src/toolkit/cards.ts#L164) | A verified representative requests records. | The rig is privately owned. | Review |

### T2A · T2A01 to T2A11

Listen, ask if the frequency is in use, then listen again. Give your call when calling or testing. A band plan coordinates voluntary use inside legal limits. Simplex shares a channel. A repeater offset is the transmit frequency minus the receive frequency.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.calling` | Station operation: choosing an operating frequency, calling another station, test transmissions | First Contact reply | [Start a local check](../src/toolkit/cards.ts#L170) | A simplex channel seems quiet. | Check a repaired mic. | Covered by an activity |
| `tech.band-plan` | Band plans: calling frequencies, repeater offsets | Gap | [Program the calling memory](../src/toolkit/cards.ts#L176) | Meet an itinerant operator on two metres. | A relay outputs 146.940 with minus 600 kHz. | Covered by an activity |

### T2B · T2B01 to T2B14

Reverse listens on the repeater input. CTCSS is a continuous access tone. DTMF sends pairs of tones for commands. Neither provides privacy. DMR uses parameters including a color code and talkgroup. QRM means interference and QSY means change frequency.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.vhf-operation` | VHF/UHF operating practices: FM repeater, simplex, reverse splits | Regional path display | [Bypass the relay](../src/toolkit/cards.ts#L182) | Check whether the caller is nearby. | Move off the relay to simplex. | Covered by an activity |
| `tech.access-tone` | Access tones: CTCSS, DTMF | Alder plate | [Decode the access card](../src/toolkit/cards.ts#L188) | A relay needs 100 Hz to open. | A controller expects keypad commands. | Covered by an activity |
| `tech.dmr` | DMR operation | Gap | [Restore a digital channel](../src/toolkit/cards.ts#L194) | The other slot carries a different group. | The digital repeater ignores a correct frequency pair. | Covered by an activity |
| `tech.troubleshooting` | Resolving operating problems | Regional radio reports | [Clean up a voice report](../src/toolkit/cards.ts#L200) | Audio breaks on loud syllables. | A hill masks a weak handheld. | Covered by an activity |
| `tech.q-signals` | Q signals | Gap | [Translate the handoff](../src/toolkit/cards.ts#L206) | A neighboring transmission covers the net. | A partner sends QSY with a channel. | Covered by an activity |

### T2C · T2C01 to T2C12

Net control calls stations and directs traffic. Check in as requested, wait for recognition and give urgent traffic priority. Copy exactly, check the word count, spell unusual words phonetically and obtain acknowledgment. ARES is a volunteer organization. RACES operates under civil defense rules. Practice does not suspend Part 97. See §§97.403 to 407.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.public-service` | Public service: emergency operations, applicability of FCC rules, RACES and ARES, net and traffic procedures, operating restrictions during emergencies, use of phonetics in message handling | Traffic desk copies | [Triage net traffic](../src/toolkit/cards.ts#L212) + sheet | A practice net is interrupted by genuine distress. | A place name is unclear in a relief message. | Review |

### T3A · T3A01 to T3A12

A reflected path can reinforce or cancel the direct wave. Move the antenna to change the path difference. Match polarization on VHF. Foliage can attenuate UHF and moving reflectors cause fading.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.path-effects` | Radio wave characteristics: how a radio signal travels, fading, multipath, polarization, wavelength vs absorption | Gap | [Trace a fading path](../src/toolkit/cards.ts#L218) | A handheld fades beside a metal wall. | UHF fades through wet trees. | Covered by an activity |
| `tech.orientation` | Antenna orientation | Gap | [Align the portable pair](../src/toolkit/cards.ts#L224) | Match an upright mobile whip. | Match a horizontal beam on weak-signal SSB. | Covered by an activity |

### T3B · T3B01 to T3B12

An electromagnetic wave has electric and magnetic fields. In air it travels about 300 million metres per second. Wavelength in metres is about 300 divided by frequency in MHz. HF spans 3 to 30 MHz, VHF 30 to 300 and UHF 300 to 3000.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.wave-properties` | Electromagnetic wave properties: wavelength vs frequency, nature and velocity of electromagnetic waves, relationship of wavelength and frequency | Gap | [Mark the wavelength ruler](../src/toolkit/cards.ts#L230) | Mark a full wave at 150 MHz. | Double the frequency on a scale drawing. | Covered by an activity |
| `tech.spectrum` | Electromagnetic Spectrum Definitions: UHF, VHF, HF | Gap | [Sort the filter drawers](../src/toolkit/cards.ts#L236) | File the 28 MHz filter. | Separate 146 and 435 MHz filters. | Covered by an activity |

### T3C · T3C01 to T3C11

Terrain can block line of sight. Atmospheric refraction can extend the radio horizon. Temperature inversions can duct VHF. Sporadic E can return six metre signals. Meteors leave brief ionized trails. Auroral scatter can sound rough. F region paths often carry HF far beyond the horizon.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.unusual-paths` | Propagation modes: sporadic E, meteor scatter, auroral propagation, tropospheric ducting | Gap | [Annotate unusual openings](../src/toolkit/cards.ts#L242) + sheet | Seconds of bursts coincide with a meteor shower. | Distant VHF stations persist during a temperature inversion. | Covered by an activity |
| `tech.skip` | F region skip | Gap | [Explain a distant report](../src/toolkit/cards.ts#L248) | A distant HF station is strong but a closer one is missing. | A trainee maps one HF return. | Covered by an activity |
| `tech.horizon` | Line of sight and radio horizon | Regional terrain profile | [Survey the relay path](../src/toolkit/cards.ts#L254) | A ridge masks two low sites. | Copy extends just beyond visible range. | Covered by an activity |

### T4A · T4A01 to T4A12

Match supply voltage, polarity and current capacity. Short heavy DC leads reduce voltage drop. Put an appropriately rated inline meter between the transmitter and load. Use the correct mic pinout. Digital operation may need audio in both directions and transmit control. RF bonding favors short wide conductors.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.connections` | Station setup: connecting a microphone, RF power meter, a power source, a computer, digital equipment, an SWR meter | Northlight receiver and microphone | [Wire a test station](../src/toolkit/cards.ts#L260) + sheet | Measure forward power into a dummy load. | A computer decodes but cannot send. | Covered by an activity |
| `tech.bonding` | RF grounding | Gap | [Quiet a chassis](../src/toolkit/cards.ts#L266) | Two bonded cases still carry RF on a long wire. | A trainee suggests removing protective earth to cure hum. | Review |
| `tech.mobile` | Mobile radio installation | Gap | [Review a vehicle fit](../src/toolkit/cards.ts#L272) | The rig resets on transmit. | A proposed mount obstructs an airbag. | Review |

### T4B · T4B01 to T4B11

Squelch mutes weak audio. A narrower filter rejects nearby signals but can cut speech. AGC steadies level, a noise blanker targets pulses and RIT shifts only reception. Excess microphone gain distorts. Memories save settings for scanning. A DMR code plug stores channels and talkgroups.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.controls` | Operating controls: frequency tuning, use of filters, squelch function, AGC, memory channels, noise blanker, microphone gain, receiver incremental tuning (RIT), bandwidth selection, scanning function | Receiver tuning | [Recover weak speech](../src/toolkit/cards.ts#L278) + sheet | A partner is slightly off frequency. Keep your transmit setting. | Ignition pulses spoil reception. | Covered by an activity |
| `tech.digital-setup` | Digital transceiver configuration | Bellweather frame report | [Patch the data rig](../src/toolkit/cards.ts#L284) | Keying works but transmitted tones clip. | Clean frames arrive at 1200 baud. Decoder shows 9600. | Covered by an activity |
| `tech.code-plug` | DMR code plugs and talk groups | Gap | [Prepare loan radios](../src/toolkit/cards.ts#L290) | Copy an approved channel set to a compatible radio. | The correct slot carries several crews. | Covered by an activity |

### T5A · T5A01 to T5A11

Voltage is a potential difference in volts. Current is charge flow in amperes. Resistance opposes current. Conductors pass charge more readily than insulators. DC flows in one direction. AC reverses periodically.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.current-voltage` | Current and voltage: terminology and units, conductors and insulators, alternating and direct current | First Contact voltage probe | [Label the supply panel](../src/toolkit/cards.ts#L296) | Mark a battery output that holds polarity. | Identify the current path inside an insulated lead. | Covered by an activity |

### T5B · T5B01 to T5B13

One ampere is 1000 mA. One MHz is 1000 kHz. For power ratios, dB = 10 log10(output/input). Doubling power adds about 3 dB. A tenfold drop loses 10 dB.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.units` | Math for electronics: conversion of electrical units, decibels | Gap | [Translate the meter scale](../src/toolkit/cards.ts#L302) | Record 0.035 A on a milliamp sheet. | Output falls from 10 W to 1 W. | Covered by an activity |

### T5C · T5C01 to T5C12

Capacitance in farads describes electric charge storage. Inductance in henries opposes changes in current. Impedance in ohms includes both resistance and reactance. RF is radio frequency, measured in hertz. For DC, watts = volts × amperes.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.energy-storage` | Capacitance and inductance terminology and units | Gap | [Sort reactive parts](../src/toolkit/cards.ts#L308) | File a 100 µF reservoir. | Find the choke marked 0.1 H. | Covered by an activity |
| `tech.rf` | Radio frequency definition and units | Gap | [Calibrate the counter](../src/toolkit/cards.ts#L314) | A counter shows 146 million cycles each second. | Label a 7100 kHz oscillator. | Covered by an activity |
| `tech.impedance` | Impedance definition and units | Gap | [Read a load label](../src/toolkit/cards.ts#L320) | An analyzer reports 50 + j30 Ω on 50 Ω coax. | A purely resistive 75 Ω load terminates 50 Ω cable. | Covered by an activity |
| `tech.power` | Calculating power | DC bench and watch load label | [Budget the test load](../src/toolkit/cards.ts#L326) | A 6 V lamp draws 250 mA. | A 12 V supply delivers 36 W. | Covered by an activity |

### T5D · T5D01 to T5D14

V = I × R. A 6 ohm resistor across 12 V draws 2 A. Series elements share current and their voltage drops add. Parallel branches share voltage and their currents add.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.ohm` | Ohm’s Law | Workbench resistance prediction | [Specify a test resistor](../src/toolkit/cards.ts#L332) | Set a 6 V load to 30 mA. | Measure 2 V across 100 Ω. | Covered by an activity |
| `tech.topology` | Series and parallel circuits | Gap | [Trace the two branches](../src/toolkit/cards.ts#L338) | One series link opens. | An independent parallel lamp opens on an ideal source. | Covered by an activity |

### T6A · T6A01 to T6A11

A resistor limits current. A potentiometer varies a division of voltage. Capacitors store energy in an electric field and coils in a magnetic field. Switches route current. Fuses interrupt excessive current. Only charge batteries designed for recharging.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.resistors` | Fixed and variable resistors | Gap | [Restore the level knob](../src/toolkit/cards.ts#L344) | Restore a variable audio control. | Limit an indicator current to a fixed design value. | Covered by an activity |
| `tech.capacitors` | Capacitors | Gap | [Smooth a supply](../src/toolkit/cards.ts#L350) | Smooth rectified ripple. | A large capacitor remains after shutdown. | Covered by an activity |
| `tech.inductors` | Inductors | Gap | [Identify a choke](../src/toolkit/cards.ts#L356) | Block RF on a DC lead. | A DC relay driver fails on release. | Covered by an activity |
| `tech.fuses` | Fuses | Northlight fuse fault | [Protect the harness](../src/toolkit/cards.ts#L362) | A harness fuse repeatedly opens. | A spare has the wrong interrupt rating. | Review |
| `tech.switches` | Switches | Bench isolation switch | [Route a test lead](../src/toolkit/cards.ts#L368) | Select one of two loads. | Break two separate paths together. | Covered by an activity |
| `tech.batteries` | Batteries | Watch battery inspection | [Match the pack](../src/toolkit/cards.ts#L374) | Label four 1.5 V cells in series. | A trainee places primary alkaline cells in a charger. | Review |

### T6B · T6B01 to T6B12

A diode conducts mainly one way. The band usually marks the cathode. An LED emits light with forward current. A transistor can use a small input to control a larger output. Gain compares output to input.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.semiconductors` | Semiconductors: basic principles and applications of solid-state devices, diodes and transistors | Gap | [Repair an indicator driver](../src/toolkit/cards.ts#L380) | A protected LED branch reads zero after a polarity swap. | A weak control line must switch a larger load. | Covered by an activity |
| `tech.gain` | Gain | Gap | [Check amplifier notes](../src/toolkit/cards.ts#L386) | 2 mA controls 100 mA. | A stage delivers 4 W from 1 W of RF drive. | Covered by an activity |

### T6C · T6C01 to T6C12

A schematic shows connections rather than physical placement. Dots join wires. Zigzags represent resistors, two plates a capacitor, loops an inductor and alternating long and short lines a battery. An emitter arrow identifies a bipolar transistor.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.schematic` | Circuit diagrams: use of term schematic, basic structure | Gap | [Recover a wiring drawing](../src/toolkit/cards.ts#L392) | Two traces cross at a marked junction. | A replacement fits on the opposite side of the case. | Covered by an activity |
| `tech.symbols` | Schematic symbols of basic components | Gap | [Restore faded symbols](../src/toolkit/cards.ts#L398) | A drawing shows two separate facing plates. | A three-lead symbol has an emitter arrow. | Covered by an activity |

### T6D · T6D01 to T6D11

Rectifiers convert AC to pulsating DC. A regulator stabilizes output. A relay switches contacts electrically. A transformer couples changing magnetic fields between windings. Meters measure and LEDs indicate. An integrated circuit combines devices. A coil and capacitor can resonate. Shielding reduces coupling.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.components` | Component functions: rectifiers, relays, voltage regulators, meters, indicators, integrated circuits, transformers | Alder relay | [Rebuild a supply diagram](../src/toolkit/cards.ts#L404) + sheet | A transformer secondary must feed a DC reservoir. | Output varies with load after filtering. | Covered by an activity |
| `tech.resonance` | Resonant circuit | Gap | [Retune the selector](../src/toolkit/cards.ts#L410) | Move a tuned circuit to a lower frequency. | A coil change raises inductance. Keep the old frequency. | Covered by an activity |
| `tech.shielding` | Shielding | Gap | [Stop stray pickup](../src/toolkit/cards.ts#L416) | Pickup appears after a metal cover is removed. | Noise follows an audio lead. | Covered by an activity |

### T7A · T7A01 to T7A11

Sensitivity describes detection of weak signals. Selectivity separates nearby signals. A mixer translates frequency using an oscillator. A VFO tunes it. A transverter changes bands. A preamp boosts received signals and an amplifier can increase transmit power. PTT keys a transceiver. Modulation carries information.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.equipment` | Station equipment: receivers, transceivers, transmitter amplifiers, RF preamplifiers, transverters | Gap | [Allocate the RF stages](../src/toolkit/cards.ts#L422) + sheet | Adapt a two-metre rig for another band. | A weak receive signal suffers cable loss. | Covered by an activity |
| `tech.receiver` | Basic radio circuit concepts and terminology: sensitivity, selectivity, mixers, oscillators, Push-To-Talk (PTT), VFO, modulation | Regional signal meter | [Trace the signal chain](../src/toolkit/cards.ts#L428) | A strong adjacent station obscures clear speech. | A mixer needs a tunable reference. | Covered by an activity |

### T7B · T7B01 to T7B11

A strong local source may overload a receiver. Compare levels while changing one variable. Reduce gain to test overload. Reduce mic gain for overdrive. Check your own station before tracing other interference. Ferrites can reduce RF on leads.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.interference-cures` | Symptoms, causes, and cures of common transmitter and receiver problems: overload and overdrive, distortion, interference and consumer electronics, RF feedback | Bellweather converter | [Trace distorted audio](../src/toolkit/cards.ts#L434) | Many false signals vanish with input attenuation. | A nearby speaker buzzes only on transmit. | Covered by an activity |

### T7C · T7C01 to T7C11

Compare a transmitter into a rated nonradiating dummy load with the complete system. Then terminate the far end of the line with that load. A mismatch that remains points to the line or connectors. High SWR can trigger power reduction. Loss heats the line and can hide a mismatch.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.swr` | Antenna and transmission line measurements and troubleshooting: measuring SWR, effects of high SWR, causes of feed line failures | Watch bridge | [Investigate power foldback](../src/toolkit/cards.ts#L440) | A rated dummy reads well near the rig but badly through the feeder. | High SWR coincides with reduced output. | Covered by an activity |
| `tech.coax` | Basic coaxial cable characteristics | Watch line test | [Identify the feeder](../src/toolkit/cards.ts#L446) | A disconnected bare cable is open from center to braid. | A flattened section passes DC continuity. | Covered by an activity |
| `tech.dummy-load` | Use of dummy loads when testing | Watch bridge | [Test without radiating](../src/toolkit/cards.ts#L452) | Bench-test a 5 W rig. | A 10 W dummy faces a 50 W continuous test. | Covered by an activity |

### T7D · T7D01 to T7D11

[Quarry service](alpha-4c.md#how-the-work-orders-work) also exercises `tech.meters`.
The operator measures load current, isolates the fixture, compares both
resistances and verifies the repair. The parallel case can demonstrate
transfer once across the service bench and Toolkit. NPC dialogue,
delivery and the closing watch award no meter credit.

Measure voltage across a component and current in series using the correct range and jack. Remove power and safely discharge stored energy before resistance checks. Electronics solder uses suitable noncorrosive flux. A poor joint may be intermittent.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.meters` | Using basic test instruments: voltmeter, ammeter, and ohmmeter | First Contact probes | [Check probe placement](../src/toolkit/cards.ts#L458) | Measure supply current. | Sort disconnected discharged resistors. | Covered by an activity |
| `tech.soldering` | Soldering | Gap | [Inspect a repair joint](../src/toolkit/cards.ts#L464) | A connection moves inside a solder bead. | A helper brings acid plumbing flux. | Review |

### T8A · T8A01 to T8A12

CW occupies little bandwidth. SSB suppresses the carrier and one sideband, concentrating speech power in about 2 to 3 kHz. USB is conventional on VHF. FM uses more bandwidth and is common on repeaters and VHF packet. Fast-scan television needs much more spectrum.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.modulation` | Basic characteristics of FM and SSB | Receiver modes | [Identify a recording](../src/toolkit/cards.ts#L470) | A constant-envelope signal swings with speech. | Only the upper speech sideband remains. | Covered by an activity |
| `tech.bandwidth` | Bandwidth of various modulation modes: CW, SSB, FM, fast-scan TV | US operating plan | [Plan filter space](../src/toolkit/cards.ts#L476) | Separate a CW tone from neighbors. | Allocate space for analog fast-scan video. | Covered by an activity |
| `tech.sideband` | Choice of emission type: selection of USB vs LSB, use of SSB for weak signal work, use of FM for VHF packet and repeaters | Gap | [Assign the voice rig](../src/toolkit/cards.ts#L482) | Join a weak-signal two-metre SSB group. | Receive a local FM packet channel. | Covered by an activity |

### T8B · T8B01 to T8B12

LEO means low Earth orbit. Orbital data and your location predict visibility. A beacon can carry telemetry. Receive the downlink first. Doppler raises the approaching frequency and lowers it on departure. Use the specified uplink mode and minimum necessary power. Rotation can cause fading.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.satellite` | Amateur satellite operation: Doppler shift, basic orbits, operating protocols, modulation mode selection, transmitter power considerations, telemetry, satellite tracking programs, beacons, uplink and downlink mode definitions, spin fading, definition of “LEO”, setting uplink power | Recorded pass | [Coach a pass team](../src/toolkit/cards.ts#L488) + sheet | A training pass shows a periodic fade despite correct Doppler. | Your downlink is much stronger than the other users. | Covered by an activity |

### T8C · T8C01 to T8C11

Turn a directional antenna to find a signal bearing. A grid locator describes an area. Contests exchange short reports. Internet links can carry voice between radio nodes. A network connection does not grant transmitting privileges.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.activities` | Operating activities: radio direction finding, contests, linking over the internet, exchanging grid locators | Gap | [Plan a club outing](../src/toolkit/cards.ts#L494) + sheet | A hidden beacon is heard at two sites. | A contest asks for a Maidenhead locator. | Covered by an activity |

### T8D · T8D01 to T8D12

Packet carries addressed data with error detection. ARQ asks for another copy. Forward error correction adds redundancy. APRS can report position. PSK changes phase. DMR carries digital voice. FT8 exchanges short timed messages. CW keys a carrier. NTSC is an analog TV standard. Microwave mesh nodes can route data.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.digital` | Non-voice and digital communications: image signals and definition of NTSC, CW, packet radio, PSK, APRS, error detection and correction, amateur radio networking, DMR, WSJT modes, Broadband-Hamnet | Bellweather packet | [Route data traffic](../src/toolkit/cards.ts#L500) + sheet | A tracker needs to share positions. | A one-way link must recover some bit errors without retries. | Covered by an activity |

### T9A · T9A01 to T9A11

Match polarization. Gain concentrates energy in some directions. A horizontal dipole radiates most strongly broadside. A beam favors a direction. A mobile whip uses a suitable counterpoise. A loading coil shortens a resonant antenna physically. A quarter wave is roughly 75 divided by MHz in metres.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.antennas` | Antennas: vertical and horizontal polarization, concept of antenna gain, definition and types of beam antennas, antenna loading, common portable and mobile antennas, relationships between resonant length and frequency, dipole pattern | Regional rig | [Choose a portable radiator](../src/toolkit/cards.ts#L506) + sheet | Reach one weak station from a fixed site. | A mobile whip moves off a vehicle roof. | Covered by an activity |

### T9B · T9B01 to T9B12

Common radio coax has a 50 ohm characteristic impedance. For a resistive load, SWR is the larger of load/line and line/load. A tuner can match the radio while the line remains mismatched. Coax loss generally rises with frequency. Select rated connectors and protect joints from moisture.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.line-loss` | Feed lines: types, attenuation vs frequency, selecting | Gap | [Choose a cable run](../src/toolkit/cards.ts#L512) | Move a long coax run to UHF. | Two suitable runs lose 1 and 4 dB. | Covered by an activity |
| `tech.matching` | SWR concepts | Watch bridge | [Compare bridge readings](../src/toolkit/cards.ts#L518) | Predict the ratio for 25 Ω on 50 Ω line. | The shack SWR drops with a longer lossy line. | Covered by an activity |
| `tech.tuner` | Antenna tuners (couplers) | Gap | [Place the matching unit](../src/toolkit/cards.ts#L524) | A tuner gives a good rig reading. | Reduce mismatch along the cable. | Covered by an activity |
| `tech.connectors` | RF Connectors: selecting, weather protection | Gap | [Weatherproof a junction](../src/toolkit/cards.ts#L530) | Select a rated outdoor UHF fitting. | Rain changes SWR after a repair. | Covered by an activity |

### T0A · T0A01 to T0A12

Isolate power and account for stored charge. Use rated overcurrent protection near the source. Never bypass a fuse. A shorted battery can deliver dangerous current. Use compatible protected packs and chargers. Follow electrical codes for grounding, bonding and lightning protection.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.electrical` | Power circuits and hazards: hazardous voltages, fuses and circuit breakers, grounding, electrical code compliance | Bench isolation | [Stop an unsafe repair](../src/toolkit/cards.ts#L536) | A chassis loses its protective earth. | A breaker trips repeatedly. | Review |
| `tech.lightning` | Lightning protection | Gap | [Inspect the cable entry](../src/toolkit/cards.ts#L542) | A storm is overhead. | A proposal uses an isolated second ground rod. | Review |
| `tech.battery-safety` | Battery safety | Watch inspection | [Quarantine a pack](../src/toolkit/cards.ts#L548) | A swollen pack still gives normal voltage. | Loose cells travel with tools. | Review |

### T0B · T0B01 to T0B11

Keep antennas and their entire possible fall path clear of power lines. Never attach them to utility poles. Tower work requires qualified help, fall protection, suitable supports, grounding and compliance with local codes. Do not climb alone.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.installation` | Antenna safety: tower safety and grounding, installing antennas, antenna supports | Watch fall zone | [Review a mast proposal](../src/toolkit/cards.ts#L554) | A mast could fall onto utility wires. | A volunteer offers a solo tower climb. | Review |

### T0C · T0C01 to T0C13

RF is nonionizing but can heat tissue and cause burns. Duty cycle is transmit time divided by the averaging interval. Evaluate power, gain, frequency, distance, access and time. Reassess changes. Keep people outside restricted areas. See §§97.13 and 1.1310.

| Concept | Syllabus objective | Standing Watch baseline | Work request and explanation | Independent decision | Teaching variant | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `tech.exposure` | RF hazards: radiation exposure, proximity to antennas, recognized safe power levels, radiation types, duty cycle | Watch site card | [Review a site card](../src/toolkit/cards.ts#L560) + sheet | A digital mode doubles transmit time at equal on-air power. | A public path now crosses the exclusion area. | Review |

## Validation and next steps

The T1C duty sheet asks players to choose the rules for land stations in Minnesota and Ontario. Check the [FCC station rules](https://www.law.cornell.edu/cfr/text/47/97.5) and the [Canadian guidance on visiting operators](https://ised-isde.canada.ca/site/amateur-radio-operator-certificate-services/en/frequently-asked-questions). The two examples leave maritime and aircraft operation outside this exercise.

Compare the 26 T1 rows with [station authority](https://www.law.cornell.edu/cfr/text/47/97.5), [FCC contact details](https://www.law.cornell.edu/cfr/text/47/97.23), [sharing](https://www.law.cornell.edu/cfr/text/47/97.101), [station control](https://www.law.cornell.edu/cfr/text/47/97.109), [permitted traffic](https://www.law.cornell.edu/cfr/text/47/97.111), [prohibitions and exceptions](https://www.law.cornell.edu/cfr/text/47/97.113) and [international exchanges](https://www.law.cornell.edu/cfr/text/47/97.117). Keep routine compensated dispatch off amateur frequencies. Review T2C against [ARES](https://www.arrl.org/ares), [immediate safety needs](https://www.law.cornell.edu/cfr/text/47/97.403), [distress](https://www.law.cornell.edu/cfr/text/47/97.405) and [RACES](https://www.law.cornell.edu/cfr/text/47/97.407). The Basin's arrangements confer no US privileges.

Have an instructor review those cases and a qualified safety reviewer check the five T0 rows plus bonding, mobile installation, batteries, fuses and soldering. See [ARRL safety](https://www.arrl.org/safety), [electrical hazards](https://www.arrl.org/electrical-safety), [OSHA battery hazards](https://www.osha.gov/lithium-ion-battery-safety/hazards) and [exposure limits](https://www.law.cornell.edu/cfr/text/47/1.1310). The game cannot approve a real installation. The next review should concentrate on misleading distractors, jurisdictional assumptions and whether players can explain an unfamiliar case without seeing two alternatives. It needs no new chapter or license class.

The [exam builder](../src/technician/exam.ts) uses the syllabus allocation of 6, 3, 3, 2, 4, 4, 4, 4, 2 and 3 questions in T1 through T9 then T0 order. Each form takes one item per group. [47 CFR §97.503](https://www.law.cornell.edu/cfr/text/47/97.503) sets 26 correct out of 35. Forms cycle each group before repeating. The scored result and selected answers stay separate from operating records. Use the current pool for its stated dates only.

Check real operations against [FCC Part 97](https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-97), including [beacons](https://www.law.cornell.edu/cfr/text/47/97.3), [third-party traffic](https://www.law.cornell.edu/cfr/text/47/97.115), [operator duties](https://www.law.cornell.edu/cfr/text/47/97.105), [identification](https://www.law.cornell.edu/cfr/text/47/97.119), [bands](https://www.law.cornell.edu/cfr/text/47/97.301), [emissions](https://www.law.cornell.edu/cfr/text/47/97.305), [power limits](https://www.law.cornell.edu/cfr/text/47/97.313) and [RF exposure](https://www.law.cornell.edu/cfr/text/47/97.13). The [ARRL exposure guidance](https://www.arrl.org/rf-exposure) illustrates variables omitted from the fictional site card. Consult current codes and qualified help for actual installations.

## Alpha 2 operating evidence

These encounters add practice to the existing clauses. The baseline column still describes Standing Watch before the Toolkit. The specialist review status remains open.

| Clause | Activity | What the player demonstrates |
| --- | --- | --- |
| T2C03 · `tech.public-service` | [The First Useful Message](../src/trafficContent.ts) | Recover a phonetic identifier and read it back. The sender accepts the equivalent single letter. |
| T2A and T2B · `tech.calling`, `tech.vhf-operation` | [Landing watch and seed exchange](../src/traffic.ts) | Find a viable return path, use simplex where required and relay the checked copy. |
| T2C · `tech.public-service` | [Traffic desk](../src/trafficPractice.ts) and [directed net](../src/watch.ts) | Resolve a gap before a readback. The second watch drill tests whether net control catches and corrects a conflicting location. |
| T7B and T8D · interference and packet reception | [Bellweather](../src/EchoBench.vue) | Check the frame and reduce interference. Playing the recovered text adds no evidence. |

[Reception rules](alpha-2.md) distinguish a saved replay, a new call, a guided reveal and feedback. The first independent correction in the changed drill can count as transfer. The optional exam remains separate.
