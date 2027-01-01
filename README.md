# Break-Squelch

The world went silent. Find out why.

In **First Contact**, Ev Calder's receiver has gone quiet. Trace the fault at
her workbench, search the band for a voice, and ride to Larch Depot for
the equipment you need to reply.

[A Place to Come Home To](docs/alpha-3.md) lets you stay at Northlight
after First Contact. Claim a page in the log, plan the morning round with
Rowan and see what changed while you were out on the ridge.

In **The Regional Network**, Rowan asks you to reach Riverbend. Try the
direct path, compare antennas and investigate the relay on Alder Ridge.

[Voices in the Static](docs/alpha-2.md) adds **The First Useful
Message** after the relay mission. Listen for a meeting point, mark the
missing detail and ask Nia for a repeat. Sound and captions use the same
recording. The [encounter proposals](docs/break-squelch-technician-campaign-encounters.md)
include later story ideas and spoilers.

Milestone 3A (**Messages That Matter**) introduces repeatable traffic requests.
Carry a seed offer to Riverbend and bring its reply back to Millcross.
The landing crew also needs a direct radio check.
The local dialogue and terrain are provisional.

[Neighbors Across the Basin](docs/alpha-4a.md) opens two roads on the
**Basin map** after Rowan acknowledges the seed count. Visit either
settlement first. Compare the blue tags with the stores board at Millcross.
At Riverbend, ask Nia what the crew will do if Alder goes quiet.
You can keep exploring or go to Bellweather at any time after the agreement.

In **Echoes of Yesterday**, Milestone 3B, visit Imani Bell at Bellweather
Station. Recover a duty register and compare it with local accounts of the
first days of the Silence.
[The Things We Remember](docs/alpha-4b.md) adds Imani’s public index,
a comparison desk and a conversation with Ev about her old log.

**Standing Watch**, Milestone 3C, ends the apprenticeship. Check the
station, take traffic under Nia's direction and run the next round yourself.

**The Operator's Toolkit**, Milestone 3D, opens after you sign the log.
Practice equipment repairs or help another operator with a station problem. The [Technician matrix](docs/technician-2026-2030.md)
lists the activities and their review status.

[The Things We Build](docs/alpha-4c.md) opens the road to Quarry Exchange.
Take a job for Rowan, try a second fault with Ben or spend the next
Riverbend watch with Ev. You can keep playing after the closing scene.

The story opens at Northlight Shack eleven months into the Silence. The
[game design document](docs/break-squelch-game-design-document.md)
proposes a larger campaign. The chapter plan, technology choices, and
expedition format remain open.

**Full campaign spoilers.** [The True History of the Silence](docs/break-squelch-silence-history.md)
establishes what happened. The [draft world and narrative bible](docs/break-squelch-world-and-narrative-bible.md)
proposes how players will discover it. The [settlements and factions draft](docs/break-squelch-settlements-and-factions.md)
describes the communities in the basin. The [Ashwater Basin settlement
dossiers](docs/break-squelch-ashwater-basin-settlement-dossiers.md)
expand on local operators, institutions and relationships. The
[principal character dossiers](docs/break-squelch-principal-character-dossiers.md)
propose individual motives and relationships. The
[Quarry Exchange and epilogue draft](docs/break-squelch-alpha-4c-quarry-and-epilogue.md)
inspired the [playable Technician ending](docs/alpha-4c.md#playable-walkthrough).

## Play locally

Use Node.js 24 and npm. In the project directory, run these commands.

```sh
npm ci
npm run build
npm run preview
```

Open the preview server's `/break-squelch/` URL. Wait for **Offline ready**
before disconnecting. Reopen the same URL in the same browser profile to
resume. For development, `npm run dev` serves the game without offline caching.
When **Update ready** appears, finish your session and wait for **Saved locally**.
Close all Break-Squelch tabs, then reopen the game to use the update.

- Explore Ev's handwritten log, the basin map, and the stopped wall clock
  at Northlight. Revisit the map as you make contact.
- Select test points to measure voltage. The meter compares each point to
  the negative terminal. The field manual explains the readings.
- Tap the spectrum or use the tuning slider. The arrow keys change frequency
  in 5 kHz steps. Select **Listen** to read what comes through. The optional
  hiss models receiver noise. **Play with sound** enables recorded lines
  from Ev, Rowan, Nia and Imani. Some exchanges use text only.
  **Play muted** keeps the captions. Replay logged calls from the **Logbook**.
- Millcross calls for ten minutes every half hour. Use **Skip to next window**
  to advance simulated time. You never need to wait in real time.
- Check the logbook for frequencies, witness accounts, and practice records.
  Ask Rowan about the Silence after you make contact to record their account.
  The simulation uses fictional station IDs and never transmits radio signals.

### Find your way around Northlight

Choose a marked object or **List actions**. On smaller screens the numbers
in the painting match the buttons below it. Approach the meter to check the
supply. Once the receiver works, try the radio. **Back to Northlight** or
**Look around** returns you to the painting. Escape does the same while
operating an instrument. You can resume at the same reading.

After First Contact, open **Basin map** to pack a meter or borrow one at
Alder Ridge. The lights at the cabinet follow the circuit. A slip pinned
above your set records the first successful call to Riverbend through
Alder, even if the relay goes quiet later.

See [Alpha 5A · A Place to Call Home](docs/alpha-5a.md) for the route,
including puzzle solutions, the scene audit and the renderer decision.

### Operate the regional station

After the first two-way contact, choose **Rest at Northlight** for
the morning check-in. Open the **Work board** to change your nickname,
wait for Rowan or defer the call. Use the transceiver to select Millcross
and make the call. The basin map shows which paths could work with your
present settings if you change just the frequency.

To go straight to Riverbend's next watch, choose **The Regional Network**.
Select the transceiver in the painting or choose **List actions** and
**Use transceiver**. Make a call to reveal antenna, placement and power
settings. Select **Alder output** to see the offset. A nonzero offset
reveals the access tone. **Show all controls** opens everything without
tuning the radio or marking the attempt guided.

Move the dial in 5 kHz steps or use a channel memory. A memory moves
the dial and leaves the other settings alone. The transmit frequency
follows the dial plus the signed offset. Check both frequencies, mode,
offset, access tone and squelch before calling.

- Compare the two power readings on the path plot. RX estimates what reaches
  you. TX at the other station estimates what reaches them. You can hear a
  reply only if both directions work. **Next watch** skips ahead to the next
  opening for the selected channel.
- Try the mast experiment at Northlight during a simplex watch. It records
  your prediction and both power estimates. You can also change any setting
  without making a prediction.
- Visit Alder Ridge to test the repeater controller. The simulated trip takes
  30 minutes each way. The service plate lists the repeater's frequencies and
  tone. **Route & plate** opens the field notes at any screen width.
- A direct contact counts even if the repeater is down. To finish the relay
  task, contact Riverbend through Alder and return to Northlight, or confirm
  the relay from home. You can keep operating, change the rig, revisit the
  ridge and run practice circuits without resetting the mission.

### Carry traffic between communities

After the relay mission, open **Traffic desk** on the regional radio. The
directory distinguishes a known station, a station you have heard on a
call attempt and one that has answered you. Millcross starts with a
two-way contact from First Contact.

1. Start with **The First Useful Message** on Riverbend's watch or select
   **Seed exchange** and tune to Millcross. Accept the request and choose
   **Receive message**. The recorded signal stays the same if you retune.
2. Select phrases or type a copy. Mark doubts with **? Unsure**. Use
   **Request repeat** on a working two-way path to the sender. **Replay**
   plays the original gaps. **Reveal missing words** counts as guidance.
   **Record copy** checks your readback with the sender before you switch
   channels. You can use digits and common shorthand.
3. Tune to the recipient and choose **Listen on desk channel**. Compare the
   outgoing text with the recorded message before you **Call and relay**.
   If you miss a watch, use **Next watch** and listen again.
   Riverbend sometimes monitors only simplex. Try a direct path
   from the shack or the ridge, or wait for the next relay watch.
4. Choose **Request acknowledgment**. A sent message stays unconfirmed until
   the recipient answers. For seed traffic, record the reply and carry it
   back to Rowan. Get Rowan's acknowledgment to finish the exchange.

While Riverbend is audible, choose **Listen for traffic** or **Make call**
to discover **Landing watch**. The landing crew wants to know whether
direct contact works without Alder. Listen on the desk channel before you
**Check in direct**. You can take requests in any order,
switch between them, visit the workbench and resume your draft later.

Open **Logbook** to revisit receipts. Later calls to Millcross reflect
the seed allocation and the cart crew's instructions. For seed and landing traffic, at the originator's
next watch you can take a new round with different wording. To keep saves
small, the log retains the first exchange and the current round for each
request. The simulated clock advances on travel and watch changes.
Typing, reading and switching panels take no simulated time.

### Investigate Bellweather

1. Finish **Seed exchange** and return to Northlight. Choose **Talk to Ev**
   in the station controls. The original receipt still counts during practice.
2. Read Ev's storm log. Ride to Bellweather and inspect the repair ledger.
   Ask Imani about the public index. You can compare the mill agreement
   with Quarry's request even if the cart never left Millcross. Back at
   the mill, show Rowan the signed tally if you picked it up.
   Take the receiver kit to unlock the **Packet bench** and **Satellite trainer**.
3. Measure the starting noise and compare it with a quieter setup.
   Match the decoder to the cartridge and recover the duty desk packet.
   Inspect the dispatch folder at Bellweather and classify its fragment.
   The emergency traffic is fictional, non-amateur and receive-only.
4. In the **Investigation journal**, select a claim and two records.
   Compare their origins. A duplicate can replace a lost copy but gives
   no independent confirmation. Keep the conclusions local. Expand
   **Dates in the records** to see which intervals overlap.
5. Copy the training beacon on approach and departure. Advance the
   recording one minute at a time. Restart it if the satellite sets.
   The recording controls never change the regional station clock.
6. Return to Northlight. The **Logbook** keeps the records, their limits
   and the sources behind each conclusion. Choose **Reopen investigation**
   to reuse the kit or troubleshoot a different noise source in **Northlight check**.
7. Open **The Blank Column** at Northlight to talk to Ev or put the
   conversation off. You can share a plan for the next watch, leave a
   route untested or proceed straight to **Standing Watch**.

Each ride takes 45 simulated minutes. You can leave early and revisit
either site. A missed watch repeats. The journal distinguishes the time
you filed a record from the date on the original.

### Stand watch

1. File the Bellweather chronology. At Northlight, choose **Standing Watch**.
   Read the kit label before checking the site and supply. Compare the
   installed system with a test load at both ends of the feeder. Verify
   the repair before going on air.
2. Tune the VHF radio. Use the station buttons to change frequency and
   **Next Riverbend** or **Next Millcross** to advance to a listening window.
   Listen after changing channels. If someone is speaking, yield and listen
   again. Include the Northlight ID in your transmissions.
3. Check in with Nia. If the signal fades, ask her to repeat before
   recording and reading back the priority traffic. When Nia hands
   you control, call Millcross. Decide when to give Rowan the floor. A
   transmitted message needs a readback before you can confirm delivery.
4. Return the report to Nia, close the net and sign the log with the time
   of the priority acknowledgment. Choose **Back to station** at any point
   to leave the watch. Reopen it to resume.
5. The **Logbook** retains the first watch. **Start another drill** loads
   a standby kit and a second set of messages. The first drill changes
   the load, duty limit and fault. Later drills repeat the same setup
   and messages. Try again after a day for spaced practice or repeat now.

### Visit Quarry or join the next watch

After Standing Watch, open **Basin map** at Northlight and choose
**Visit Quarry Exchange**. Compare the stock tags, then open **Work orders**.
Rowan needs a test box for the stores desk. You can leave it on the red tray
and come back. After signing the card, check the return shelf and take
the box to Rowan at Millcross. Look for Ben on the next shift.

At Northlight, **Join The Basin Is Listening** starts the optional epilogue.
You can go straight there after signing the watch. Choose to check in or
listen to the landing crew, tune Riverbend and use **Next Riverbend watch**
if needed. Yield to the first minute’s landing report before calling.
See the [walkthrough](docs/alpha-4c.md#playable-walkthrough)
for readings, routes and ways to pick up interrupted work.

### Practice at Northlight

At Northlight after your first signed watch, choose **Operator’s toolkit**.
Browsing the desk starts no timers. Choose **Quarry** to test the faulty
load bank that Tomas Reed sent to Northlight. Trace the schematic.
Disconnect the supply before measuring resistance or replacing a part.
Reconnect it and check the current at the series link. File the total power
in milliwatts. **Help a trainee** gives Ben Calderon a different circuit.
Try the switching and indicator experiments under the meter controls.

Choose **Riverbend** to compare antennas. **Sweep line** pins a reading
while the live table follows your changes. Compare delivered power at
the target and explain the result. **Northlight** has a recorded signal
and several filter widths to compare. Monitor again after changing the settings.

Pick a **Work request** on the club duty sheet for US training cases.
The Technician checkpoint recommends more practice. You can leave or
reset an instrument at any time. Settings, readings and unfinished form
entries reset on departure or reload. The selected order, assistance and
filed results persist. These are loaned tools and paper exercises. They
neither spend nor produce supplies.

### Review Technician practice

Open **Settings** and choose **Technician checkpoint** at any time. Search
by group or keyword. Expand a group for its US reference and your recorded
work. After Bellweather, use the links to revisit instruments and practice
at Northlight. **US operating plan** checks two example HF contacts on
paper. It never keys the game radio.

**Practice exam** draws one item per group. Select an answer to move on.
Close to pause, or finish all 35 to see the score, corrections and group
references. Corrections include the original diagrams and text descriptions.
A new form replaces the last result. The exam never unlocks
a mission. This is rehearsal only. Passing grants no license and does not
predict an official result.

### Keep a backup

The game saves in IndexedDB and keeps one previous checkpoint. If you
tune quickly, it saves the latest setting after the current write finishes.
Wait for **Saved locally** before leaving. In **Settings**, choose **Export save**
before clearing site data or changing devices. To load a file, choose **Import save**, review
the mission step, and confirm replacement.

The [save reader](src/save.ts) accepts only the current development format.
Alpha 5A keeps Alpha 4C’s format 6. If the browser holds an older save,
the game starts a temporary session with autosave paused. **Export save**
copies that session. An export from the older build can only be used with
a compatible build. Alpha 5A cannot import it. To replace the older progress
and resume saving, open **Settings** and confirm **Restart mission** or
import a format 6 save. Your optional nickname, motivation and
experience are included in exported files.

If another tab saves first, this tab stops saving. Export any progress you
want to keep before reloading. The same advice applies when the browser
blocks local storage.

## Simulation limits

The [workbench](src/bench.ts) models an ideal DC source, a series break,
and a resistive load. The [receiver](src/radio.ts) models a continuous beacon
and a scheduled voice signal with a relative strength scale, a tuning
response, mode matching, and a squelch threshold. It does not predict real coverage.

The [practice record](src/learning.ts) maps observations to selected
Technician groups in the design document. **First try** means the first
answer was correct. A diagnosis also requires measurements at both ends
of the part before you name it. Ev guides the Northlight tasks, so a first try there
still counts as **Guided**. At Larch Depot, finding the broken lead without
a hint, the field manual, or corrective feedback counts as **Independent**.
Once you inspect the tester, consulting the manual back at the shack also
counts as guidance. You can measure and tune as often as you like without
using an attempt. The record makes no claim about mastery or exam readiness.

### Regional VHF model

The [simulator](src/network.ts) uses a fictional grid in kilometers and
antenna elevations in meters. Northlight is the origin. Millcross is 6 km
west, Alder is 18 km north and Riverbend is 15 km east and 20 km north.
The portable position is 400 m south of the repeater. Millcross monitors
simplex. Riverbend also listens via Alder except during its simplex-only
watches. See **Listening windows** under **Route & plate** for both stations'
[daily schedules](src/schedule.ts).

Each leg starts with transmit power in dBm, adds both antenna gains in dBi,
then subtracts placement, free-space, diffraction and fixed losses in dB.
The free-space equation uses 32.45 + 20 log10(frequency in MHz) +
20 log10(distance in km), following [ITU-R P.525](https://www.itu.int/rec/R-REC-P.525).
The [P.526 single knife-edge approximation](https://www.itu.int/rec/R-REC-P.526)
uses the height of one midpoint sample relative to the line between antennas.
The drawing exaggerates elevation. Only that sample and the endpoints affect
the calculation.

| Assumption | Value in this scenario |
| --- | --- |
| Player antenna gain | Whip −3 dBi, vertical +2 dBi, beam +7 dBi toward Riverbend and −5 dBi elsewhere |
| Placement | Low at 2 m with 16 dB indoor loss or no extra loss outdoors. The 12 m mast has 2 dB feed loss. |
| Fixed stations | Both towns use 5 W and +2 dBi at 8 m. Alder uses 10 W and +4 dBi at 16 m. |
| Receiver | −100 dBm minimum, 9 dB fixed extra path loss, relative 0 to 9 display and adjustable squelch |

The relay checks both legs in both directions. To hear the output, the
controller must draw current and the distant station must be on watch.
To access the input, the radio must transmit on the right frequency with
the matching [CTCSS tone](https://arrl.org/files/file/On%20the%20Air%20Email/Unlock%20Repeaters.pdf).
These are simulation settings. The game never keys a transmitter.

The losses, antenna patterns, thresholds and schedules are teaching choices.
The model assumes exact channel tuning and a fixed noise floor. It omits
Earth curvature, refraction, fading, multipath, interference and detailed
terrain. It has no measured accuracy for real locations. The [controller](src/controller.ts)
models an ideal low-voltage DC circuit in steady state, including a resistive
coil. It gives no instructions for servicing real installations.

### Reading the regional practice record

The [regional log](src/region.ts) records a first path trial, the mast
comparison, the measured diagnosis and the first successful contacts.
It maps those observations to T3C, T9A, T7D, T2A and T2B in the draft design.
For the diagnosis and repeater access, an explicit hint gives **Guided**.
Browsing the regional handbook during the mission leaves the attempt
unchanged. **Open repeater help** counts as guidance for both unfinished
tasks.
Without a hint, a rejected diagnosis or failed access attempt during a live
watch gives **Feedback-assisted** on success. Otherwise the record shows
**Independent**. Measurements, ordinary tuning, missed windows and a relay
that has no power do not count as failed attempts. Repeating a successful
call preserves the original evidence.

Playtesting still needs to establish whether learners can distinguish a weak
return path from a quiet channel, interpret the service plate and transfer the
measurement strategy to another fault without coaching.

### Traffic practice and limits

The [traffic log](src/trafficPractice.ts) maps actions to the
[NCVEC 2026–2030 Technician curriculum](https://ncvec.org/index.php/2026-2030-technician-question-pool).
T2A covers channel selection and calling. T2B covers VHF operating practices,
including repeater access. T2C covers message handling, including the phonetic
gate letter. The landing check asks players to apply station setup to a
different problem.
A successful check records the site, antenna and power. It cannot establish
long-term retention.

A traffic hint guides the selected request. Opening the field manual guides
all accepted, unfinished requests. A corrected copy or rejected active
attempt counts as feedback assistance for that step. A missed watch or an
unpowered relay leaves the support level unchanged. Each observation keeps
its original support level. Independent means the player completed that
action without those aids.

The [ARRL guide for traffic handlers](https://www.arrl.org/files/file/trainingTrafficHandlersGuide.pdf)
informs copy checks and acknowledgment. The simulator supplies a station ID
and address. Read back the details to the sender before relaying them.
The traffic desk omits the full radiogram format. Standing Watch covers
directed net procedure. In the drill, compare Rowan's readback with the
ramp you sent before accepting the receipt.
The ID is fictional. In the US, amateur stations generally transmit their
assigned call sign at the end of a communication and at least every ten
minutes during it under [47 CFR § 97.119](https://www.law.cornell.edu/cfr/text/47/97.119).
The story does not establish permission to handle real supply traffic.
[Restrictions on transmissions](https://www.law.cornell.edu/cfr/text/47/97.113)
and [third-party traffic rules](https://www.law.cornell.edu/cfr/text/47/97.115)
apply to real US amateur operation.

### Bellweather simulation and practice

The [receiver model](src/echoRadio.ts) uses fictional levels and thresholds.
The [ARRL interference guide](https://www.arrl.org/files/file/RFI/Thompson%20Noise.pdf)
describes switching supplies as possible noise sources. The simulation
adds coupled interference and receiver noise as powers. It rounds the
signal-to-noise ratio to whole decibels. Attenuation reduces both the wanted
signal and external noise. The receiver's own noise floor stays fixed.

The [AMSAT packet example](https://www.amsat.org/wordpress/wp-content/uploads/2014/01/AMSAT_Journal_ISS_Packet.pdf)
informs the 1200 baud setting. Below 6 dB the model loses sync. With the
correct rate at 6 to 11 dB, one bit changes. At 12 dB or above the bytes
arrive intact. The decoder compares byte sums modulo 256. This detects the
modeled error but can miss other errors. Real [AX.25 framing, section 3.7](https://files.tapr.org/tech_docs/AX25/AX25.2.2.pdf)
uses a 16-bit frame check. The exercise models packets only. It omits modem
waveforms, digital signal processing and error correction.

The fictional pre-storm pass uses nine one-minute samples. Elevation and
range rate are simplified independently for tuning practice, so the two
series do not describe a single calculated orbit. The beacon is visible
above zero degrees. The model estimates
the frequency shift as `−frequency × range rate / speed of light`, then
rounds to the nearest kHz. It accepts tuning within 2 kHz. The direction
and scale follow [AMSAT's UHF tuning guidance](https://www.amsat.org/wordpress/wp-content/uploads/2014/01/Work_FM_Sats-20131010.pdf).
The trainer makes no claim about present satellite availability.

The [practice record](src/echoPractice.ts) uses the
[2026 to 2030 Technician pool](https://ncvec.org/index.php/2026-2030-technician-question-pool).
An observation records a reading or attempt. A hint marks the relevant
task **Guided**. Corrective feedback before success gives **Feedback-assisted**
credit. Otherwise the first successful demonstration is **Independent**.
Repetition preserves that result. The optional dock check has its own record.

| Group | Practice in this slice | Follow-up in the toolkit |
| --- | --- | --- |
| T7B | Compare noise before and after a change, then troubleshoot a different source at home | Overload, pickup and delayed retrieval |
| T8D | Match packet rate and reject a corrupt frame | Digital duty sheets and a receive filter exercise |
| T8B | Track a receive window and compensate for Doppler in both directions | Recorded pass planning and uplink decisions |
| T7C, T2C, T0 | Standing Watch adds a bridge, a directed net and site checks | Complex loads, emergency decisions and site reviews |

### Standing Watch model and limits

The [watch](src/watch.ts) uses the regional radio, operator IDs, traffic
copy comparison and existing station schedules. This is a fictional
exercise across two channels with separate listening windows. Northlight
holds traffic between rounds. Riverbend's first minute carries a local
report. A successful exchange or a yield costs one simulated minute.
Waiting jumps to the chosen station's next window. No audio is required.
The clock abstracts airtime and does not measure compliance. Real US
operators should use suitable working frequencies and their assigned
call signs. Do not run a net on a national calling channel.

The [bench](src/watchBench.ts) compares purely resistive equivalents
on a 50 Ω line at one frequency. For load R, the reflection coefficient
is `(R − 50) / (R + 50)`. Its square gives the reflected fraction.
The idealized 1 W test omits reactance, line loss, foldback and radiation.
All substitutions isolate power automatically. The fictional site card
specifies a duty limit, fuse and access restrictions. Its ten-minute
exercise interval is not an FCC exposure calculation or a wiring guide.

The [checkpoint](src/technician/readiness.ts) uses demonstrated actions.
A hint or a consulted watch reference marks the current task guided.
Opening the field manual while the watch is paused also counts as guidance.
Corrective feedback marks a successful retry assisted. The initial SWR
prediction stays in the log without affecting the diagnosis score.
The watch can show transfer when you copy traffic in a new role. Only
the first drill can show transfer for isolating a changed fault.
A drill started at least 24 real hours after the last signed log can
record independent delayed retrieval. The device clock affects this
label only. Missing a day has no penalty. These observations do not
establish educational effectiveness or full-group proficiency.

The first signed watch stays separate from the current drill. New
drills replace previous drill evidence. Rest at Northlight to see
what Ev found in your log and inspect the work Tomas left for you.

The [2026 to 2030 NCVEC pool](https://ncvec.org/index.php/2026-2030-technician-question-pool)
and original diagrams are public domain. The local bank preserves item IDs
and choice order from the February 19 revision. The [exam](src/technician/exam.ts)
rotates deterministically through each group. Its score stays separate
from the practical record. The [coverage matrix](docs/technician-2026-2030.md)
lists sources, practice paths and outstanding specialist review.

### Operator's toolkit model and limits

The [toolkit](src/toolkit/Toolkit.vue) runs at Northlight after the first
signed watch. Its practice load bank also opens at Quarry. It leaves the station clock, rig, terrain, contacts, archive
and traffic agreements untouched. Tomas sends the tools to Northlight.
Quarry has no new coordinates or simulated radio path. The [instrument
models](src/toolkit/instruments.ts) run entirely in the browser.

* The isolated DC trainer uses ideal resistors and at most one open.
  All voltage and current readings follow the selected topology. The Ω
  fixture lifts the part for measurement. Wrong ammeter placement trips
  an interlock. A real meter needs the right leads, jack and range.
* The 6 V step uses the first-order response `1 − exp(−t/τ)`. The time
  constants are RC and L/R. The separate protected indicator assumes
  a 4 V supply, a 2 V forward LED, transistor current gain of 100 and
  zero saturation voltage. It omits leakage, reverse breakdown and heat.
* The analyzer samples 138 to 154 MHz in 2 MHz steps. Straight electrical
  lengths use 75 or 150 divided by MHz in metres. For a teaching load
  with Q of 10 and constant R of 50 or 73 Ω, reactance is
  `R × Q × (f/f₀ − f₀/f)`. The nearest sample to zero X can differ
  from the best match. The [reflection magnitude](https://go.keysight.com/us/en/assets/7018-06829/application-notes/5952-3706.pdf#page=25)
  is `|(Z−50)/(Z+50)|`. SWR is `(1+ρ)/(1−ρ)`. One watt travels down
  a matched line with an illustrative square-root frequency loss law.
  [Reflected power crosses the line twice](https://www.arrl.org/files/file/Technology/tis/info/pdf/0403067.pdf).
  Crossed polarization subtracts an illustrative 20 dB only at reception.
  The exercise omits calibration, ground effects, cable phase, radiation
  pattern and efficiency. Sweep frequencies confer no operating rights.
* The receiver compares a rectangular filter to the occupied center of
  a 2.4 kHz USB or 10 kHz FM recording and one stronger carrier.
  A clear FM recording uses the [Bellweather packet](src/echoRadio.ts)
  check. The selector models neither demodulation nor actual readability.

The [practice book](src/toolkit/book.ts) uses the existing save format
with an optional toolkit record. The import limit is 64 KiB. A test with
all 95 activities filed twice in both contexts and a pending retry per
activity produced 52,642 bytes. The book keeps the latest result and
first independent demonstration for each version, including transfer
evidence. The checkpoint lists open tasks first, then the oldest eligible
repeats. It reserves one of the first three suggestions for a new activity
while any remain.
A record includes station minutes, device timestamps and any help
received on the current attempt.
An incorrect submission marks a retry feedback-assisted. The filed
page reveals the bench note after both versions are complete. Asking for
a group reference guides all unfinished work in that group. The plan hint
covers T1B and T1F. Opening the manual in the workshop also marks
accepted traffic requests guided. Resetting a meter keeps the help record.
A quick repeat keeps prior assistance for that version until the player
starts a fresh attempt at least 24 hours after the last filing.
Independent means the game recorded neither help nor a rejected submission.
It cannot detect outside help or guessing.

Only the first unassisted teaching result on the first teaching round can
show transfer. Delayed retrieval requires a new independent attempt begun
at least 24 real hours after the previous result for that activity. There
is no deadline. The [matrix](docs/technician-2026-2030.md) identifies
37 cases for regulatory and safety review before making broader coverage
claims. Next, have operators try the cases with unfamiliar equipment and
check whether their explanations agree with the recorded decisions.

#### Milestone 3D verification

The local Node.js 24 run passed 80 unit tests and 41 Chromium scenarios.
Type checking, the production build, actionlint and `git diff --check`
passed. The offline run restored an exported workshop save at 375 pixels
wide. A separate check matched all 92 ordered clauses to the February
syllabus and followed each matrix link to its activity. These checks cover
keyboard entry and text readouts. They do not include a screen reader
study, hardware measurements or instructor sign-off.

## Verify the slices

```sh
npm test
npm run build
npx playwright install --with-deps --only-shell chromium
npm run test:browser
```

The [mission tests](tests/contact.spec.ts) run against the production build
in Chromium. They cover keyboard navigation, an offline contact, interrupted
repairs, portable saves, concurrent tabs, and recovery when storage fails.
The [regional browser tests](tests/region.spec.ts) play both missions offline,
import a First Contact save, recover a
partly completed repair and revisit the radio and lab. The [link tests](tests/network.test.ts)
and [expedition tests](tests/region.test.ts) exercise the model without Vue.
The [traffic tests](tests/traffic.test.ts) check partial deliveries, alternate
paths and duplicate receipts. The [offline exchanges](tests/traffic.spec.ts)
cover an exported pending receipt and a portable station with a saved draft.
The [Bellweather playthrough](tests/echoes.spec.ts) resumes an interrupted
exchange offline, exports mid-pass and finishes on a phone-sized
screen. The [journey tests](tests/echoes.test.ts) verify every checkpoint
along that route, including the source links behind each conclusion.
The [watch tests](tests/watch.test.ts) check both faults, missed windows,
delivery order and delayed practice. The [offline watch](tests/watch.spec.ts)
restores a pending relay and signs the log. The [exam tests](tests/exam.test.ts)
verify composition, corrections and grading. The [browser run](tests/exam.spec.ts)
resumes an offline paper, loads a schematic and tests an occupied band edge.
The [instrument tests](tests/instruments.test.ts) check measurements,
interlocks and filter behavior. The [toolkit tests](tests/toolkit.test.ts)
check matrix IDs, practice records, assisted retries and save boundaries.
The [browser tests](tests/toolkit.spec.ts) exercise both workshop contexts,
offline restoration, keyboard entry and narrow screens.
The [update tests](tests/offline.spec.ts) check that the browser announces a
waiting update and rejects a stale copy of the page.

OpenAI image generation produced the [paintings](src/art) of Northlight,
Larch Depot, Alder Ridge, Bellweather, Millcross, Riverbend and Quarry Exchange for this game. Ev and Rowan's
[First Contact recordings](src/scene/voice) use synthetic voices generated
with OpenAI Sound. The [Alpha 1 manifest](docs/alpha-1.md#asset-manifest),
[Alpha 2 manifest](docs/alpha-2.md#asset-manifest),
[settlements](docs/alpha-4a.md#asset-manifest),
[Bellweather](docs/alpha-4b.md#implementation-and-assets) and
[Quarry and the ending](docs/alpha-4c.md#asset-manifest) document the sources. The build bundles
fonts and icons locally and includes third-party notices in `dist/licenses.txt`.

## Branches and deployment

Start a `feat/` or `fix/` branch from `development` and open a pull request
back to `development`. To release a tested change, open a pull request from
`development` to `vue`, the default branch. Both branches require two approvals
and resolution of review conversations. New commits dismiss stale approvals.

The [test workflow](.github/workflows/test.yaml) checks every branch push
except `main`. On `vue`, a successful run passes the tested `dist/` files to
the [Pages deployment](.github/workflows/deploy.yaml). GitHub Pages serves
the output from `main`.
