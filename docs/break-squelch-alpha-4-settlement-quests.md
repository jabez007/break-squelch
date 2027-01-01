# Break Squelch — Alpha 4: The People Behind the Voices

**Creative development draft 0.1**\
**Scope:** Settlement visits, character-led encounters, and the local Technician ending.\
**Companion to:** Technician Alpha plan; Technician campaign encounter proposals (T01–T10); Ashwater Basin settlement dossiers; principal character dossiers; authoritative history of the Silence.\
**Status:** Proposed scenes and dialogue, not final canon or an implementation handoff. Use [Alpha 3's world clock, scenes, contacts and save system](alpha-3.md) as the starting point for settlement visits.

## 1. Creative contract

The Technician campaign is the story of an apprentice becoming a dependable operator. The player has heard other voices, made contacts, and learned that a working radio does not automatically make a working community. Alpha 4 introduces the people and places on the other end of the microphone, then shows what can happen because people communicate.

The essential experience is an illustrated environmental RPG: look around, meet people, choose a useful goal, travel or use the radio, investigate a concrete problem, and observe the result. Technical activity is one part of a scene, not a separate school subject.

A place should already be doing something when the player arrives. A resident should have a reason for talking to the player other than explaining an exam topic. A promise should become a result only when somebody actually fulfills it. Make attentive players feel like neighbors, not the region's new governing authority.

**Continuity:** Preserve M1–M3D's first outcomes, radio mechanics, source evidence and mapped learning opportunities. No new mandatory General material, no C7 playback revelation, no Basin Agreement, no new villain or explanation of global events. Stories and jobs may use the actual M3D cases; no duplicate simulator or parallel campaign. T03 in Alpha 2 is the implemented meeting-message bridge, not the originally proposed mug relay. Do not rewrite it. Any proposed supporting character, personal detail, local event, prop, and test scenario below is subject to creative review. Do not adopt coordinates, exact seasons, population totals, precise times or quantitative equipment parameters until reconciled with the game.

### Dialogue notation

- **[Action]** is an interaction played using existing scene, simulation or narrative primitives.
- **[Condition]** is an actual world or encounter prerequisite, not an invisible correct-answer gate.
- **Player options** express intent, questions, work priorities or a technical decision. The player does not need to type a script or pick the morally approved reply.
- Dialogue is sample authored text. Short lines should be available as captions; voice key moments first. Player narration may use selected text and does not require recording a separate protagonist voice.
- Named supporting cast: use Rowan, Nia, Imani, Tomas, Ben and Ev as the essential speakers. Mara, Daniel, Bea and other dossier roles are optional small parts; the principal can carry their lines if resources are limited. Kit is not required to close the alpha.

## 2. Visit structure, geography and narrative pacing

| Visit / quest                                       | Placement                                                                        | Essential player experience                                                                       | Persistent result                                                                |
| --------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Four Bags, Not Six (T04, part 1)                    | After the first M3A seed agreement; do not invalidate the existing landing watch | Meet Rowan, inspect stores, confirm what has actually been agreed                                 | Current exchange status, visited location                                        |
| Two Routes, One Promise (T04, part 2; T02 callback) | Available with Millcross follow-up or after M3A; reuse actual fallback           | Meet Nia, check the appropriate local link, confirm a schedule or report                          | Verified path and schedule; separate receipt if transfer occurs                  |
| A Receipt With No Delivery (T05)                    | Lead from traffic into M3B                                                       | Visit Imani, follow a historical question using the receiver and records                          | Existing evidence plus a labelled local record/observation if authorized         |
| The Blank Column (T06)                              | After Bellweather; aligned with E09 in existing campaign                         | See Ev's dilemma and choose how to improve future watchkeeping                                    | Character acknowledgment and optional backup plan                                |
| Fix Something That Matters (T09)                    | Following Standing Watch and M3D invitation                                      | Meet Tomas and Ben; use a real existing repair/toolkit case and help someone reproduce the method | Tested work order, useful object or method; earned station change, not automatic |
| The Basin Is Listening (T10)                        | Local epilogue after the appropriate M3C outcome; enrich if optional work done   | Hear a functioning network and see ordinary lives improving                                       | Terminal local epilogue/event record; optional ongoing play                      |

These are quests woven between existing milestones, not a new mandatory itinerary following M3D. The First Morning, Chair Beside the Bench and Morning After are Alpha 3. Integrate with them rather than restaging them. T02 Alder Ridge travel/arrival can be enhanced with a shortcut, a second position or safe signal comparison if needed, but the scope does not require another propagation minigame.

Don't require both physical visits just to advance an already completed milestone. Physical travel and contact availability are distinct. Functionally equivalent radio follow-up is available when a location is not yet accessible or the player wishes to postpone a visit; a radio call does not flag a place as visited. Existing saves should enter compatible current-day versions, with no historical first outcomes rewritten.

### What the radio can do on a visit

The [regional model](../src/network.ts) lets the player transmit at Northlight and Alder Ridge. Millcross and Riverbend are destinations. A visit can include a conversation at the local set or a plan for a later call. For a playable radio follow-up today, take the set to a supported position and wait for the other operator's window.

Operating a player rig at either settlement requires new work. Add the operating sites and the missing terrain profile between Millcross and Riverbend. Check each path in both directions, including access to Alder. Update the [save schema](../src/save.ts) and format number to preserve the new positions and logged attempts. Never substitute Northlight's path for a local one.

In each radio scene, listen before calling. If someone is using the channel, wait or agree on a clear alternative. Identify the station, including during a test. Keep the Basin's fictional station names and channels separate from US amateur practice. In a US example, make contact on [146.520 MHz](https://www.arrl.org/band-plan) and agree on a clear simplex channel for routine traffic. Use the assigned call sign at least every ten minutes during the exchange and at the end, as described in [47 CFR § 97.119](https://www.law.cornell.edu/cfr/text/47/97.119).

## 3. Millcross — Four Bags, Not Six

### Arrival and scene

Millcross is a working agricultural settlement with homes, a mill, common stores and a handwritten public noticeboard. Outside, people are carrying sacks, working on a door hinge and waiting for a coordinator. Inside the stores are labelled bins and a ledger. Don't paint everyone as dressed in rags or standing in a queue for catastrophe rations. There is a recognizably ordinary community here.

**Audio:** Wind, footsteps on gravel, birds, a distant intermittent mechanical hum if the mill is running. Indoors, sacks shifting, paper sliding, conversation. Do not make the mill run if its current state says otherwise.

**Hotspots:** Store board, seed bags/labels, desk with ledger, an exterior radio position if supported, Rowan's work area, exit/map. The player can explore before talking to Rowan; private household inventories are not displayed.

### Beat 1 — A familiar voice

[Player arrives for the first time after contact with Rowan. No radio filter when face to face.]

**Rowan:** Oh, you're Northlight.

**Rowan:** Sorry. I meant to say something more impressive than that. It's strange hearing you without the speaker.

Player options:

- "It's good to finally meet you."
- "Ev sent me to check on the seed arrangement."
- "The radio's changed things for us too."

**Rowan, warm option:** You're real, then. I'd been picturing someone much taller.

**Rowan, practical option:** Good. I've got six bags and three versions of when somebody is coming for them.

**Rowan, reflection option:** I used to spend half my day answering a phone. Never thought I'd miss it.

[Converge.] Rowan invites the player to see the public stores board. [The First Useful Message](../src/trafficContent.ts) and [Rowan's dossier](break-squelch-principal-character-dossiers.md) establish Dad as Rowan's father. If Rowan acknowledged the meeting message, they can say, "Dad got the right gate, by the way. Thanks for that." Leave his name, home and occupation open. Rowan uses they/them.

### Beat 2 — What did we actually agree?

[Open stores board and ledger; show six offered, four requested, two retained. Show current outcomes, not an assumed pending state if a receipt already exists.]

Check the [first messages](../src/reception.ts) before choosing Rowan's lines. Use the original exchange and signed watch even if the player has since practiced a different version.

- If Millcross acknowledged "LOAD AT EAST STEPS AFTER DAWN", show the posted instructions. Ask whether they apply to these four bags. Leave the pickup unconfirmed until someone reports it.
- If the first watch logged "HOLD CARTS AT NORTH LANDING", show the time and place of that order. Ask the crew whether it affects this collection before scheduling a cart. The order names neither the east steps nor a cargo. It establishes no release, pickup or delivery.
- If both entries exist, keep both on the board. Use the follow-up to settle the current plan without changing either record.

Optional Mara, responsible for reserves: "Four can go. The other two stay here. That was the agreement."

**Rowan:** I know. I'm not trying to change it. I just need to tell somebody when to have them ready.

Player can inspect:

- The copy of the seed agreement from M3A.
- The locally posted collection schedule, whose source and freshness are labelled.
- A collection/delivery receipt if genuinely present.
- An authorized public stock label (not a private household ledger).

**Rowan, agreement only:** They said they copied it. That's all I know for certain.

**Rowan, instructions on file:** I've got the loading note. Did anyone see those four bags go?

**Rowan, hold on file:** They asked the carts to hold at North Landing. Let's check which crew that was.

Player options:

- "I'll check when Riverbend can collect the four."
- "Let's mark collection as unconfirmed and check later."
- "Is the delivery already recorded somewhere?"

**Rowan, first:** Thank you. I'd rather tell the people here once, correctly.

**Rowan, second:** That's fair. I'll put 'pending' on the board. A blank line seems to turn into a rumor by lunchtime.

**Rowan, third:** Let's look before we start making another list.

[Use actual record status. If already verified, inspect or acknowledge receipt, skip reenacting a delay and offer an optional subsequent exchange instead.]

### Beat 3 — Useful action

Make the follow-up from Northlight or Alder Ridge, or visit Riverbend to ask in person. For a call, tune, listen, identify, establish a two-way path and check the copy. A visit alone cannot log a radio contact.

Example new follow-up message, if compatible with actual time and prior schedule: **FOUR BAGS READY — CONFIRM NEXT COLLECTION WINDOW**. Nia's response contains an available time or phase and pickup point chosen from the actual world state. Use the shared Alpha 2 intelligibility system; allow uncertainty, relevant readback, repeat, and retuning. Do not require a bad signal if the valid path is clear.

If a pending collection is established, the worker moves four tagged bags to a collection area and leaves the two reserves. Packing is an optional physical interaction, not a click sequence required for completion. Collection status only changes after an authored pickup or independent report. A later arrival scene at Riverbend is one possible fulfillment, not proof in advance.

**Rowan, confirmed schedule:** That's a time I can put on the board.

**Rowan, no usable path or uncertain copy:** Leave it pending. I'll take 'I don't know' over something I have to explain away tomorrow.

**Optional Mara:** That's what the reserve is for. We promised four because we can afford four.

### Beat 4 — Why the past matters

Optional inspect: an old, locally retained copy of a request for support from the early crisis, if approved as scene flavor. Exact goods, date and status derive from approved historical material; no new evidence ID or claim of deliberate withholding. If no approved physical record exists, use Rowan's qualified recollection rather than fabricating a primary source.

**Rowan:** We used to get these little acknowledgments. Then you'd wait for the truck. And wait.

**Rowan:** I don't know whether anybody sent it or whether the paperwork just kept moving after everything else stopped.

Player options:

- "Who kept the originals?"
- "Did anyone here see the delivery?"
- "I can ask Ev about it later."

**Rowan:** Bellweather probably had the request records. Imani would know what was still there.

This is a plausible lead, not established evidence of what happened nationally, a guarantee of a record, or a requirement to obtain all optional material. Main M3B remains reachable.

### Visible outcome and learning

- Visited Millcross and met Rowan are distinct from established radio contact.
- Board represents offered/requested/reserve, acknowledgment, schedule, collection, delivered and unknown independently.
- Actual fulfillment triggers a scene of four bags being received or an independently sourced report, not an inventory reward for the player.
- Optional follow-up from Rowan after actual fulfillment: "We've put the planting plan up. I've got a date next to that promise now."
- Teach message handling, readbacks, honest uncertainty, receipt tracking and context-specific communication. No exact transcribing of an answer displayed above the box.
- If the player postpones, Rowan can later ask at a reasonable reschedulable window. No crops fail because the user logs off.

## 4. Riverbend — Two Routes, One Promise

### Arrival and scene

Riverbend's landing is busy in a modest, improvised way: people checking ropes, crates labelled for local destinations, a chalk or paper board of departures and a sheltered radio position. The community has rules for transport, and workers have lives outside the radio. Nia's dispatch notes are not the municipal government's entire decision process.

**Audio:** Water, wind, footsteps on timber, brief human conversation. The dock winch sound introduced in Alpha 2 can recur only when it is actually operating; do not use the same masked gate exchange as a new first event.

**Hotspots:** Public landing board, radio desk, path/terrain view, sheltered fallback operating position if valid in the model, arrival/collection point, exit/map.

### Beat 1 — The other end of the call

**Nia (looks up from notes):** Northlight?

**Nia:** Good. Give me a minute. I told two people I'd be in three places today.

Player options:

- "I heard the meeting message."
- "I'm checking Millcross's seed collection."
- "What needs doing?"

**Nia, first:** Then you heard the winch too. I've asked them to let me know before they run it. They keep promising.

**Nia, second:** Four bags. Not six. That's the number I've got.

**Nia, third:** Nothing heroic. I need to know who I can reach if the usual route fails.

[Use lines only when the corresponding contact occurred. Nia invites the player to look at the board.]

Optional Daniel: "I can hold a window. I can't hold a crew all morning."

**Nia:** And I can't promise a window the crew hasn't agreed to.

### Beat 2 — Test a second way

**Nia:** Alder Ridge made our lives easier. But I'd like an arrangement that still works if it goes quiet.

[Display known paths on the map. Plan the check with Nia at Riverbend. Operate from Northlight or Alder Ridge using the existing regional controls and direct simplex landing procedure. A call from Riverbend itself depends on the operating site work in section 2. If the direct path fails, try another supported position or record the fallback as unverified.]

Player actions:

1. Inspect current operating position and equipment.
2. Select the existing appropriate path to a known participating station.
3. Listen first. Identify the station when calling, even for a test. Verify the reply.
4. Select and configure a genuinely independent existing fallback when possible.
5. Confirm successful reception and, when needed, two-way contact.
6. Note what does and does not depend on Alder Ridge, and schedule a backup window.

Use tangible RF feedback: receiver state, S-meter/quality, relevant readback, operating controls. Avoid an answer card that declares one route correct before the player tests it. If a second path is already verified, this can be a short fresh confirmation or a discussion instead of repeating a complete puzzle.

**Nia, if both work:** Good. If one of us gets nothing next time, we know where else to try.

**Nia, fallback unavailable:** Record that. A plan that works only in the notebook is still a problem.

**Nia, if the player immediately increases power without checking path/setup:** Let's see whether we're even talking to the same place first.

If either station is unavailable, keep the test pending, try another legitimate path/window or follow a guided recovery. Do not punish a careful operator for asking for a repeat or using accessible captions.

### Beat 3 — A schedule someone can keep

The landing board has a proposed collection window and a distinct confirmed one. Player can send the ready report, receive Nia's updated time and relay it on a valid connection; if earlier Millcross follow-up already established it, review the existing agreement. Both parties consent to the plan.

Example exchange (adapt times to world state):

- Nia: "Collection can be in the next available morning window. Confirm four at Millcross."
- Player: meaningful readback with quantity and window, unknown if not copied.
- Nia: confirmation after accurate exchange.
- Rowan (when actually contacted): "Four ready. Copy the morning window."

Player choice:

- Follow up during the available window.
- Let the participating operators conduct the planned follow-up and return to it later.
- Leave a qualified pending note and take another optional job.

The plan remains recoverable. Do not force the user to wait in real time. If the player is present for a later independently authored collection report or delivery scene, the board can progress. The radio check itself is not proof of a shipment.

**Nia, successful plan:** That's a plan. Not a delivery. We'll add the receipt when someone actually sees it arrive.

**Nia, if delivery is later independently confirmed:** Four came off the landing. That one's finished.

### Beat 4 — The human side of discipline

Optional off-duty conversation:

Player: "Do you always keep a schedule for everything?"

**Nia:** Only the things that don't cooperate when I don't. Which lately is most things.

Player: "Who takes over when you're off duty?"

**Nia:** There are other operators. I'd like them to have a system that doesn't need me to explain it every morning.

This sets up Standing Watch and eventual distributed responsibility. It does not make Nia retire or award a faction alignment. Other people already operate in Riverbend.

### Visible outcome and learning

A radio path note, a mutually confirmed schedule, and an actual receipt if witnessed are separate records. Replace the paper board through state-driven visuals, not reputation XP. Nia may refer to the player's chosen backup later only if it was demonstrated. Reinforce propagation, configuration, simplex and repeater distinction, valid contact versus address book, redundancy, standard phrasing and transfer of a message into an operating plan.

## 5. Bellweather — A Receipt With No Delivery

### Arrival and scene

Build on the existing Bellweather painting. The office is partially functioning: desks and labelled binders, a receiver with the original interference problem, an index, a waiting chair and evidence of other residents. Some shelves have been consolidated. No bunker aesthetic, secret vault or mocking caricature of bureaucracy.

**Audio:** Paper, a ticking or mechanically quiet office object if available, outside wind, appropriate receiver noise. In-person Imani is unfiltered.

**Hotspots:** Public request index, authorized records, receiver, comparison desk, noticeboard of useful manuals, Imani, exit/map. Preserve original M3B objects and interactions.

### Beat 1 — An old question

**Imani:** Northlight. Ev said you might come by.

[If no prior introduction or actual message from Ev, use: "You're from Northlight? Come in."]

**Imani:** If you're looking for a record, tell me what you're hoping to establish. That helps me find the right one.

Player options:

- "Rowan remembers help that never arrived."
- "We received a message recently, but that didn't tell us whether the job was done."
- "I want to understand what happened here."

**Imani:** We can look. But a request and the result of a request aren't always in the same folder.

### Beat 2 — Build an account without inventing one

[Use the approved locally scoped records or existing archive materials. The following is an illustrative presentation, not a decision about the exact historic request.]

| Record card                                                         | Establishes                                           | Doesn't establish                            |
| ------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------- |
| Millcross public request copy or Rowan's recollection               | A documented or reported request, depending on source | Whether a replacement or delivery was sent   |
| Bellweather response/status record, if present in approved material | The recorded status, attributed to its source         | Verification of arrival                      |
| Independent local named witness testimony, if actually obtained     | The limits of what that person observed               | Fate of other shipments or government intent |

The player selects sources and builds a brief attributed note. Instead of a quiz where the correct label is already printed prominently, let them inspect original fields, compare identifiers/dates and ask Imani or a contact to clarify. Two copies of the same underlying report do not count as two independent witnesses.

Possible report conclusions:

- "Request recorded; completion not established by these records."
- "The local witness did not observe delivery during the interval they described."
- "Delivery confirmed," only if there is genuine corroboration.
- "Unknown until we have the source."

If the player attributes the event to intentional abandonment based only on missing records, Imani replies without moral scoring:

**Imani:** You can be right to be angry and still not know who made the decision. This page doesn't tell us.

If they claim delivery occurred solely because it was acknowledged:

**Imani:** That's the request. Now we need the receipt. If we don't have one, the record ends there.

**Imani, qualified conclusion:** Yes. We can preserve both the request and the fact that we couldn't establish the result.

The optional historical request remains a scoped story lead and never substitutes for E07/E08 or introduces E13 prematurely. If the approved source is absent, the appropriate gameplay is recording a local recollection, locating what existing records actually show and retaining uncertainty, not manufacturing documents.

### Beat 3 — The receiver is not the record

[Imani directs attention to the existing receiver/noise and archived recording tasks.]

**Imani:** There's something else I can let you look at. The receiver has been giving us trouble. I'd rather you hear it than have me tell you what I think it says.

Player performs M3B's existing interference diagnosis, receives the archived material, isolates what is intelligible and compares copies and provenance. Use Alpha 2 receive-only presentation. No transmit controls or live-repeat request addressed to a recording. The fragment is recovered only when the established task says it is heard/obtained.

**Imani, after actual E08 acquisition:** It doesn't say restoration happened. It says it hadn't been confirmed.

Player options:

- "So is the old network still out there?"
- "What evidence would help us tell?"
- "We should record exactly what we have."

**Imani, first:** I hope some of it is. I can't tell you that from this fragment.

**Imani, second:** Another observation, with a source we can establish. Not just another copy of the same words.

**Imani, third:** Agreed. Keep the words, the source and what we don't know.

No wording identifies the later replay source, confirms a present-day authoritative station or solves the historical cause. Put only canonical acquired fragments into the evidence record.

### Beat 4 — Something worth keeping (optional)

A public repair-manual copying request provides a small non-mystery payoff.

Optional Bea: "If something happens to this shelf, I'd rather it wasn't the only one."

**Imani:** We can make a copy. Keep the source label with it, and leave the private records here.

Player chooses an approved public copy (for example, an already available station procedure or maintenance note), checks its source and places a labelled copy in Northlight or Quarry if they actually travel/contact and the authorized copying operation takes place. No collectible requirement; no personal data. This may be a simple scene interaction, not a new scanning or crafting system. The appropriate destination acknowledges actual receipt later.

**Imani:** A copy is useful. A copy we can trace back to the original is better.

### Visible outcome and learning

Bellweather becomes a recognizable work place; the existing fragment and source comparison retain their canonical semantics; a public copy can appear on the receiving bench, not a fabricated discovery. The optional report can be returned to Rowan with an honest limitation. Reinforce reception, interference, source tracking, duplicate versus independent evidence, observed versus inferred facts, and qualified reporting.

## 6. Northlight — The Blank Column

**Placement:** After M3B, before the existing Chair Beside the Bench / Standing Watch. Respect E09's actual trigger; if already acquired, this is reflection, not new evidence.

### Scene and gameplay

In an evening or another suitable quiet interval, the repaired receiver hums softly. Ev is sitting with her notebook, not standing next to the player as a tutor.

**Ev:** How was Bellweather?

Player options:

- "Full of things people were waiting for."
- "There are still a lot of gaps."
- "I don't think we've got enough to say much yet."

**Ev:** No. Probably not.

[Ev opens her existing operating log with consent. Only show factual acquired material or follow its established acquisition interaction. Player can inspect the entries and compare a relevant already acquired roster if appropriate. Neither log proves the fate of someone whose calls stopped.]

**Ev:** I could tell you exactly how much power we had. I couldn't tell you how long we'd need it.

**Ev:** I stopped running a relay for a while. We had to keep something working. Some calls went unanswered after that.

Player options:

- "What made you decide?"
- "Do you think another route would have helped?"
- "What can we do differently now?"
- "We can leave this for another time."

**Ev, decision:** We had enough for some things, not everything. I made the decision with what I knew.

**Ev, alternate route:** Perhaps. I can't go back and test it.

**Ev, future plan:** More people who know how this works. More than one way to make a contact. And a plan we can change when something stops working.

**Ev, leave:** All right. The book will still be here.

No dialogue choice decides whether Ev was responsible for the Silence or proves what would have happened. If the player wishes, document a future fallback from actual previously tested paths or mark verification pending. That note can be referenced in the existing Alpha 3 watch prep, without changing M3C's canonical task.

Ev closes the notebook.

**Ev:** I could use a night when somebody else has the chair.

This is a gentle lead into existing Alpha 3 content, not a second watch handover. Allow an accessible short version and a skip/resume path. No reward for pressing Ev to disclose more. No fabricated E09.

## 7. Quarry Exchange — Fix Something That Matters

### Arrival and scene

The former maintenance site has a row of workbenches, an inventory counter, tagged bins, a public work board, a test area and several people performing useful tasks. One ordinary fixture or tool has been repaired with care. The place is visibly productive, but many parts are worn, incompatible or untested.

**Audio:** Tools in occasional use, pencil scratching a tag, quiet exchanges, an equipment fan where appropriate. Silence during focused radio or meter interaction. No workshop noise that interferes with essential captions or accessible feedback.

**Hotspots:** Job board, test bench, component bins, documentation, Tomas and Ben, return shelf, exit/map.

### Beat 1 — Not a supply shop

Check the [Northlight work record](../src/toolkit/book.ts) before offering the [load bank](../src/toolkit/LoadBank.vue). If `toolkit.log.bank.field` exists, show the filed result and skip the original diagnosis. If the teaching case is still open, offer Ben's parallel circuit. If `teach` is also filed, offer another job or a look at the notes. Preserve the assistance recorded on both jobs.

**Tomas, filed repair and teaching case open:** I've got your readings here. Show Ben where you'd start on the other set.

**Tomas, both cases filed:** Ben left your notes by the meter. Saves me a walk across the shop every time somebody opens that drawer.

**Tomas, first job:** Ev said you'd learned to measure before replacing things.

[For the first job, if Ev did not introduce the player, change opening: "Northlight, is it? Let's see how you like our bench."]

**Tomas, at the bins:** Most of these labels mean somebody had a pencil.

**Ben:** This one says tested. I don't know what they tested.

**Tomas:** Exactly.

Player options:

- "What needs repairing?"
- "Can I try the test bench?"
- "I'm looking for something useful for Northlight."

**Tomas:** We have work if you want it. And a bench if you want to learn. Neither involves me making a part work by telling you it's good.

The lab and full Toolkit are freely accessible. The player can undertake a practical quest, explore instruments or defer work. Do not make the optional story request an arbitrary access gate for M3D objectives.

### Beat 2 — Two jobs on the board

Introduce simple authored work orders using existing supported M3D cases. Candidate props and requesters:

- **A light for the stores desk:** Rowan has a small battery-powered lamp/low-voltage load that is unreliable. Millcross's board is readable during daylight but additional lighting is useful.
- **A dependable test or operating accessory:** An established Northlight or Riverbend fixture, test lead/load or other existing compatible case is needed for routine work, not a life-critical emergency.

Exact hardware and readings must be selected from actual supported Toolkit models. If a lamp is not a close match, make the prop a compatible existing device rather than add a circuit engine. No mains wiring, unattended battery hazards or real-world dangerous repair instructions.

**Tomas:** They're both worth doing. Neither needs to be first because I said so.

Player options:

- "I'll look at the stores lamp first."
- "Let's test the other accessory."
- "I'll work on something later."

If actual component scarcity is authored, Tomas/Ruth explain the measured stock and the cooperative allocates it. If both jobs are feasible, both remain feasible. No manufactured scarcity or player control of community resources.

### Beat 3 — The repair, played not narrated

[Use the existing low-voltage simulated case and instruments. The scene/bins link directly to the authoritative model, without a duplicate set of answers.]

Suggested action sequence:

1. Inspect the equipment label, symptom, current connections and available compatible parts.
2. Isolate/de-energize the appropriate simulated device before continuity/resistance measurement.
3. Choose relevant tests and compare actual readings.
4. Determine likely fault or incompatibility and distinguish measured results from guessing.
5. Select a compatible working part or connection if available; otherwise document what is missing and defer honestly.
6. Reassemble/check the simulated device using safe applicable procedures; verify expected function with the existing model.
7. Write a concise work-order note (selected measurements, repair, test outcome) instead of typing a paragraph from memory.

**Ben, on first inspection:** Is it the part that's bad, or is it something between the part and the supply?

**Tomas, if swapping without diagnosis:** We can try it. I'd rather know why the last one didn't work before we spend another.

**Tomas, after correct safe diagnosis/verification:** There. That's something we can put our name on.

**Tomas, if no compatible part:** Good measurement. Bad inventory. Write down what we actually need.

Recovery: a wrong prediction prompts the model's consequence and targeted optional guidance. No automatic consumption of scarce supplies for trying a safe experiment unless explicitly supported; never encourage unsafe test conditions. If the game has approved safety interlocks, show why an action is not appropriate and allow recovery. An honest unresolved result may still finish the work-order investigation as diagnosed/deferred, but not count as repaired or independent mastery.

### Beat 4 — Ben's turn

[An existing changed practice variant becomes Ben's follow-up case. Ben has agency: he proposes a test, acts on supported guidance and reports a measurement. No fake AI dialog/runtime.]

**Ben:** Can I do the next one?

**Tomas:** You can if you tell me why you're doing it.

Player actions:

- Choose a useful next question/test for Ben, relying on the earlier reasoning.
- Compare Ben's actual simulated result against the prediction.
- If Ben's result is different, help investigate a changed condition rather than supply an answer sheet.
- Confirm the repair or write down remaining uncertainty.

Example exchange (adapt exact readings to model):
**Ben:** Same symptom. But this time the connection tests good. So the first fix wouldn't help.

Player options:

- "What does the supply measure here?"
- "What does the equipment label tell us about the load?"
- "Show me what you've tested so far."

**Ben:** Right. It's a different fault, even if it looks the same.

**Tomas (after verified result):** Good. Now put the method on the board so one of us can get lunch without being indispensable.

The player can let Ben finish under Tomas's supervision where appropriate or choose a guided learning path. Record actual player assistance and technical performance separately. Ben's success does not automatically prove the player's independent competence; do not overwrite first outcomes or later C5–C8 training arc.

### Beat 5 — Return something useful

The work order moves from requested to diagnosed, allocated, repaired/verified or deferred only based on actual actions.

If repaired and returned at Millcross:

**Rowan (switches on the lamp):** Well. That's better than holding the ledger up to the window.

**Rowan:** Tell Ben thank you too, if he helped.

If repaired for Northlight or Riverbend, use equivalent scene-specific acknowledgement and an actual visual object change. A tested spare or replacement tool may appear at Northlight only when legitimately earned under existing state. If deferred, the recipient gets a truthful note and a future request rather than an apologetic game-over.

**Tomas, optional later check-in:** It works when somebody else uses it. That's the test.

### Toolkit integration beyond the first job

Keep existing exercises as the underlying lab. Present optional jobs from familiar characters when model and scope align:

| Request (draft)                  | Speaker     | Existing mechanic                                    | Visible payoff                                                        |
| -------------------------------- | ----------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| A suspect load                   | Tomas / Ben | M3D safe power, load and meter case                  | Tested/untested tag; completed or deferred note                       |
| A noisy receiver                 | Imani       | Existing interference or filter exercise             | Qualified repair/inspection report                                    |
| A feed-line or antenna question  | Nia         | Existing antenna sweep and matching/line diagnostics | Verified finding and safe next step                                   |
| A repair someone else can repeat | Ben         | Existing changed case and explanation/retrieval      | Documented method and verified independent result when actually shown |

Only author a few short jobs for the alpha. Do not turn each syllabus clause into a unique quest. The explicit lab and practice remain accessible, even if a player never takes a side job; verify all required objective learning and assessment pathways.

## 8. Northlight / regional network — The Basin Is Listening

### Placement and state

A satisfying Technician epilogue is available after the appropriate successful Standing Watch milestone. Optional settlement visits and M3D work enrich the scene; they must not be arbitrary ending gates. Present the ending at a plausible next operating window after a genuine in-game time transition. The player can initiate it, postpone it, or return to ordinary play afterward.

### Closing scene

Northlight has the acquired equipment, actual contacts on the map and real notes on the board. Evening or morning lighting suits current world time. If no new repairs were earned, show only earned state. Ev is doing something other than hovering over the controls.

One or two brief exchanges from established available operators are selected based on actual state. If the player chooses to operate, use existing legitimate path and readback interactions; if observing an already valid contact run by an established NPC, do not credit the player with unperformed mastery.

**Nia:** Riverbend checking in. Next watch is on the board. We've got a fallback if it's needed.
[Use fallback claim only if actually verified; otherwise: "We'll check the alternate path next time."]

**Rowan (only if receipt verified and work plan actually posted):** Riverbend confirmed all four arrived. We've put the work plan up.
[If arrival verified but plan not posted: "Riverbend confirmed all four arrived. That's one promise we can mark complete."]
[If pending: "Four are agreed. Collection is still pending. I'll let you know when it changes."]

**Tomas (only if a changed repair was independently reproduced and verified):** That method of yours worked on the next one too.
[If only initial repair: "The first one's tested. We'll take the next one when the bench is free."]

**Imani (optional if a copy/report has actually been handled):** I've logged the source and the date. The original is still here.

[If a capable established operator handles a routine check-in without Ev's help, let it happen. No claim that the entire Basin is now self-sufficient.]

Ev reaches toward the microphone, then stops.

**Ev:** They've got it.

[A brief pause. She picks up her cup.]

**Ev:** Tea?

Player options:

- "Make it two."
- "I want to listen a little longer."
- "What's on the board for tomorrow?"

Each is a valid close, not a branching moral ending. Ev's bench remains active. The player has earned a role, not a real-world license; the real Technician readiness assessment stays optional and separate.

### After the credits/end marker

Return to the persistent shack. Make this a quiet end-of-arc marker rather than a reset or mandatory examination. Provide optional repeatable requests, free listening and a future scheduled contact. If a weak unexplained reception is used, it is separate, unidentified and receive-only; no General contact, E10+, present-day central command claim or C7 replay disclosure. An unidentified signal is a future invitation, not a forced cliffhanger or a guarantee the player can resolve it in the alpha.

## 9. Small optional encounters for a living Basin

Only add one or two examples per release budget, preferably reusing the scenes already needed. Authored variants should reflect actual simulated conditions and support rescheduling.

### Millcross — The wrong day

**Rowan:** I've got the right quantity and two different days in the notes. Before I put this up, can we check which one they actually agreed to?

Use the radio path and meaningful fields from a distinct low-stakes new message (not the canonical seed agreement). Clarify the date/window when actually contacted, update a public schedule or leave it pending. On success Rowan crosses out the outdated entry and labels the new source. Revisit accurate handling without an explicit quiz.

### Riverbend — A second pair of ears

**Nia:** I've got a useful route from here. Think we can find one from the other position?

Compare actual reception and contact conditions using existing path simulation. A verified independent path may enter an operating note; an unverified one remains a proposed route. No forced perfect score or unsafe expedition. A useful negative finding is allowed.

### Bellweather — One source, two copies

**Imani:** Someone brought in another copy of the same note. Is it another observation, or are we counting the same report twice?

Compare two existing or approved noncritical document copies and their identifiers/provenance; attach a qualified note. Avoid using this as premature proof of Bulletin 47's later replay mechanism. If the distinction is unresolved, preserve uncertainty.

### Quarry — Something returned

**Ben:** It worked yesterday. It doesn't today. I've written down what changed.

Use a changed existing diagnostic case and compare the actual measurements to the previous note. Verify if repaired; if not, record diagnosed/deferred. No infinite loot and no historical record changes from repeat cases.

### Northlight — A watch someone else can cover

**Ev:** We've got another pair of hands next week. Shall we leave them a useful set of notes?

Prepare a brief operating handover with actual contact schedule, verified path and known limitation. Kit is optional and can remain offscreen for Alpha 4; an already existing capable operator may use the note. Save actual receipt and separate any later independent performance. Do not conclude Ev's full series arc early.

## 10. State and implementation guidance

This document is content direction, not a requirement to build a new framework. Reuse the Alpha 3 event and scene systems after auditing the actual implementation.

**Minimum reusable interaction primitives:** inspect an object, talk with a character, select intent, inspect/compare source, operate a real instrument overlay, travel or reschedule, update a board from a verified fact, and observe a state-driven environment change. An encounter definition should reference existing technical actions and consequences instead of hard-coding a separate answer-check function.

**Keep separate facts:**

- Physical visit versus heard voice versus verified two-way contact.
- Operator familiarity/consent versus radio availability and path.
- Offer, request, acknowledgement, schedule, collection, and independently verified delivery.
- Work-order request, diagnosis, allocation, completion and verification.
- Actual evidence acquisition and source provenance versus narrative reflection.
- Story choices, assisted and independent performance, optional practice and real elapsed-time retention scheduling.

Use named, bounded encounter/relationship flags rather than hidden affection/faction meters. Show meaningful results, not every flag as a UI badge. Old saves may enter a scene as a later reflection/follow-up; do not forge a first encounter, repeat a signed watch or falsely replay a confirmed message. Restore partial dialogue/recovery without requiring replaying a whole milestone.

**Access:** All meaningful choices, instruments and outcomes need keyboard, touch and non-audio counterparts. Respect replay/clarification distinctions. Visually identify speakers if useful; captions include the name and playback mode in the accessible region. Key in-person dialogues are unfiltered; only received radio versions use radio effects. No mandatory online speech synthesis, LLM dialogue, analytics or backend. Voice assets must be original/authorized and packaged efficiently.

**Real-world distinction:** Fictional post-Silence coordination is not blanket permission to use actual amateur radio for business traffic or outside license privileges. Frame present-day rules accurately through existing verified/versioned content or field manual. The game simulates; no real transmission. Qualified curriculum, technical and safety review remains an Alpha 5 requirement.

## 11. Alpha 4 prioritization and verification

### Minimum content target

1. Establish first-visit presentation and core dialogue for Millcross, Riverbend, Quarry Exchange; expand existing Bellweather scene with character/record context. Use a backdrop and selected stateful hotspots, not a free-moving 3D environment.
2. Implement a shared Millcross/Riverbend seed follow-through across the two places. Preserve the agreed allocation, recoverable schedule and separate fulfillment. Integrate at the correct point in existing M3A.
3. Contextualize the Bellweather archive and Ev conversation around the existing mystery evidence. No extra global revelation.
4. Integrate at least one existing M3D case through Tomas/Ben and a tangible work-order result, plus a changed case or explanatory interaction.
5. Deliver T10, with truthful condition-dependent dialogue and post-ending free play.
6. Add optional recurring mini-encounters only after the core paths are playable.

**Defer if necessary:** Secondary named cast/portraits; fully voiced ambient conversations; extensive visual variants; the optional public-manual copying quest; a second repair order; regional politics, detailed economies, hub/Cedar Junction, later mysteries and factions. Keep core dialogue available in accessible text when audio coverage is incomplete. No General campaign starts during Alpha 4.

### Playtest scenarios

- Fresh player enters Millcross after M3A, recognizes Rowan, sees four requested/two retained, and cannot confuse a verified schedule with physical receipt.
- Player skips the physical visit or defers the optional job; essential content remains reachable. Later visit remains available.
- Riverbend fallback operates only with valid simulation conditions; a failed or postponed test is recoverable and not falsely logged as success.
- Bellweather gives contextual motivation for the existing investigation and preserves E07/E08/E09 and source semantics. Neither repeated wording nor copies prove independent provenance.
- A previously completed M3C or M3D save sees truthful later dialogue, no duplicated records or fabricated completion.
- A repair actually produces a verified working result; a deferred case is not called fixed. Ben's changed case is based on simulated outcomes, not scripted success.
- In-person interaction sounds and looks different from radio reception. Muted, screen-reader, mobile and keyboard paths remain viable.
- The epilogue works with partial optional content and truthful conditional reports, then returns to free play.
- An uncoached player can name at least one person and describe why they chose their next task; learner can later apply a practiced concept to a changed case. These are qualitative formative observations, not measured effectiveness claims.

## 12. Creative questions for Jimmy

1. Should Mara, Daniel and Bea appear as small speaking characters now, or keep the pilot cast limited to the five principals and Ben? The design works either way.
2. Is the seed delivery shown on-screen as a small visual celebration, or primarily through actual independently confirmed reports and changed boards? Both preserve the first agreement.
3. Should Bellweather's optional public-copy request be included now? It would plant an early positive vision of distributed knowledge without forcing politics.
4. Does the epilogue end on quiet tea and ordinary traffic alone, or include a separate unidentified signal afterward? The quiet ending should stand on its own in either case.

These are creative decisions, not blockers to implementing the underlying visits. Keep the local story human, the technical simulation honest, and the larger history unresolved.
