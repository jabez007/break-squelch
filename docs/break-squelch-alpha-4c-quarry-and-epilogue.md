# Break Squelch — Alpha 4C: The Things We Build

**Writer-facing design draft 0.1 · Technician campaign · contains campaign spoilers**

**Purpose:** Develop T09 (Fix Something That Matters), T10 (The Basin Is Listening), the Quarry Exchange settlement visits, Tomas Reed and Ben Calderon's relationship, and the integration of practical electronics work into the story.

**Status:** Proposed narrative and playable encounter design, not an implementation handoff. Alpha 4B is in progress. Reconcile exact world-state prerequisites, supported Toolkit cases, equipment, names and dialogue with the final 4B code before implementation. This document expands the earlier Alpha 4 settlement-quest design; it does not supersede the authoritative history of the Silence.

## 1. Dramatic premise

At First Contact, the player needs Ev's help to repair a radio. At Quarry Exchange, someone else needs the player's help to understand a repair. At the end of the campaign, the player is entitled to take their place at an operating station and also to step away from it.

The antagonist here is not a villain. It is the loss of capacity: machines that cannot be repaired, parts whose condition is unknown, expertise concentrated in too few people, and an understandable impulse to keep doing urgent work oneself instead of teaching somebody else.

The three complementary character trajectories are:

- Ev: from feeling responsible for every contact to sharing a bounded responsibility.
- Tomas: from regarding personal oversight as the reliable way to keep equipment working to valuing a verified method another person can repeat.
- Ben: from being useful primarily as an assistant to being acknowledged as a participant in the technical work, with his own expertise and limitations.

The player does not solve all three people. The player helps create circumstances in which they can make choices of their own.

**Quarry's thesis:** A good repair restores one machine. A good method increases the number of people who can restore the next machine.

**Technician ending thesis:** The Basin is not saved. It is learning how to reach one another again.

## 2. Quarry Exchange as a place

### Arrival

Quarry Exchange occupies a former industrial maintenance site. It is less a post-apocalyptic marketplace than a working shop that has become a civic institution. Exact exterior location remains open. It predates the player and will continue working after they leave.

Suggested illustrated scene: a high-ceilinged shop with daylight through old clerestory windows, metal workbenches worn shiny where hands have rested, a repaired clock above a handwritten work board, shallow drawers of sorted components, old commercial inventory stickers alongside newer paper tags, a separate testing area, and a hand-painted notice:

> IF YOU TESTED IT, WRITE DOWN HOW.

A clearly separate out-of-service shelf contains items that are not ready to use. The place is busy, not prosperous. There should be evidence that people have fixed something for pleasure as well as survival: a child's battered toy awaiting an ordinary nonurgent repair or a small mechanical clock somebody cared about.

Suggested audio: occasional tools and drawers, pencil on cardboard, footsteps on concrete, one fan where its presence is justified, distant quiet conversation. Lower or suspend competing ambient audio when an instrument or radio challenge is active. Captions and keyboard navigation must preserve all actionable information.

| Scene region      | Interaction                                                  | Consequence                                         |
| ----------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| Tomas's bench     | Conversation, equipment examination, contextual repair offer | Player can ask for or decline assistance            |
| Ben's bench       | Notes, changed fault, explanation                            | Shared method documents a real result               |
| Work board        | Read/select nonurgent requests, inspect state                | Actual assigned/in-progress/verified/deferred work  |
| Inventory counter | Inspect tested/untested/compatibility information            | Allocated resources reflect actual available stock  |
| Test bench        | Enter existing simulation/lab                                | No gated prerequisite beyond existing access policy |
| Return shelf      | Inspect verified items awaiting collection                   | Separate repaired from delivered                    |
| Door              | Return to hosted settlement/map/shack                        | Preserve in-progress work                           |

No new movement engine, free-form NPCs, procedural shop economy or combat system is needed. Use the established illustrated scene/hotspot interaction. Props and changed object states should be visible in the game world rather than only appearing as quest badges.

### Culture and governance

Workers, salvage crews, newcomers and apprentices comprise a cooperative, with elected stewards and a service queue. An experienced technician can say a part is unsuitable or a device isn't ready; that does not automatically authorize that technician to decide which settlement deserves a scarce resource. That distinction becomes important in later chapters.

Millcross exchanges food and useful materials; Quarry provides maintenance and repair labor. Riverbend needs dependable equipment and scheduled work. Northlight needs tools, spare parts and teachers. Bellweather's records and manuals are valuable only if provenance and usability both survive.

Ruth Okafor, the previously proposed inventory steward, can appear as a small role if it helps demonstrate the distinction between stock on paper and tested stock; otherwise Tomas can handle the minimal interaction. No new major-character obligation for Alpha 4C.

The public board is not a shop selling everything for XP. It records what can be done, what actually happened, and what is still waiting. Players can decline work without losing access to the lab or being scolded.

## 3. Tomas Reed — the man who could not order another part

### Character foundation

Tomas is a former industrial maintenance lead, an old professional peer of Ev's, with a history of service work familiar to Rowan. Before the Silence, he could diagnose a failure and often trust that a supplier or specialist would eventually show up. When resupply failed, the diagnosis might still be right while the repair remained impossible.

His notes from that period are incomplete. Some repairs worked, some did not, and some devices were never tested. E06 retains its established scope and provenance: it does not prove that all equipment failed in the same way, nor unlock new global causation.

He remembers the frustration of spending work on a repair that could not be finished. The exact failed device and date remain intentionally unspecified. His insistence on a verified inventory and work queue arose from that experience. He is not a severe, unfeeling mechanic, just a tired person trying to make scarce effort matter.

### Want, fear, blind spot

- Wants: Equipment that stays working and a community that can maintain it.
- Fears: Loss of trained people and the wasting of irreplaceable parts or time.
- Blind spot: The quickest safe solution today can be to do it himself; repeated every day, that makes everyone increasingly dependent upon him.
- Need: Recognize when supervised experimentation, documentation and progressively independent work are themselves responsible forms of maintenance.

### Voice and relationship beats

His jokes target processes, machines and himself. He corrects unsafe or unproductive procedures without humiliating Ben or the player. He can be skeptical of an unverified result while still being generous.

**Tomas:** It says tested. It doesn't say what they tested it for.

**Tomas:** If the only person who understands your repair is the person who did it, congratulations. You've built yourself another problem.

**Ev, optional before visiting:** Tomas has a way of making two questions sound like an inspection. Don't let that put you off. He's worth listening to.

**Tomas, if Ev's introduction actually occurred:** Ev thinks I don't leave enough mistakes for other people to make.

**Player:** Does she have a point?

**Tomas:** Occasionally. Don't tell her I said that.

Tomas's growth is evidenced by action: he leaves the meter in Ben's hands, asks a question instead of supplying a result, then signs a verified procedural note. No sudden embrace of every novice as an unsupervised technician. His later C5–C8 participation in co-op decisions, training and regional documentation remains open.

## 4. Ben Calderon — knowing what you don't know

### Personal history

Ben had office and administrative work before the Silence. He was used to working with records, keeping track of requests and explaining processes. His prior experience is not worthless because it is not a trade certification. Quarry initially needed someone to make sense of salvage and pending work. He became an apprentice because he wanted to understand why the parts he was recording mattered.

Ben has learned enough to ask better questions than he could at the start of his apprenticeship. He is frustrated when the approved method exists only in someone's memory. He sometimes wants to jump from a familiar symptom to a familiar answer. Tomas's caution sometimes feels like distrust.

His strengths are noticing contradictions in records, explaining something to another novice, and writing a method that can be used without an expert standing nearby. He is allowed to recognize something the player or Tomas overlooks.

### What changes in this chapter

Early: Ben can organize the work but feels he has to ask permission before doing anything substantive.

Middle: The player collaborates with him on a real diagnostic problem. He sees the relation between measurements, hypotheses and records.

Late: He encounters a similar symptom with a different cause. He explains the difference and offers a procedure somebody can follow. Tomas either signs off on what was verified or identifies what remains to be tested.

The player can support, learn alongside him, or ask Tomas to guide the session. Ben does not need to become a certified expert or be the player's subordinate. He will continue training beyond this campaign.

**Ben:** I used to keep track of parts before I knew what half of them did. Turns out a list of parts and a list of useful parts are very different things.

**Ben:** When he says "the usual test," I wish he'd remember I wasn't here for the last ten years of usual tests.

**Ben, later:** I think I can write this so somebody doesn't have to ask me what I meant.

Ben's joking frustration should not turn into cruelty toward Tomas. Tomas knows Ben contributes; he needs to learn how to give Ben room to contribute in another way.

## 5. Encounter Q1 — The Things Worth Keeping

**Placement:** Use the existing Quarry/M3D introduction or invitation after the appropriate Standing Watch milestone and morning transition. Do not create an invitation from an uncontacted NPC or lock already-available Toolkit capabilities to this story scene.

**Purpose:** Give the player a place, people and reason to perform practical electronics work.

### Opening

[On entering, Tomas is looking at a tag on a small device. Ben is working at the board.]

**Tomas:** Northlight, is it? Let's see how you like our bench.

[Use the Ev introduction variation only if the introduction occurred.]

**Ben:** This one says tested. It doesn't tell me anything else.

**Tomas:** See if it's got a date.

**Ben:** Doesn't.

**Tomas:** Then somebody tested their pencil.

Player dialogue choices:

- "What are you working on?"
- "Ev told me I could learn a few things here." (Only if appropriate.)
- "I'm looking for something we can use at Northlight."

**Tomas:** We have work if you want it. And a bench if you want to learn. Neither involves me making a part work by telling you it's good.

The player can inspect two tags. One identifies only a claimed condition; the other identifies what was measured, its result and known limits. Identify the better evidenced item, without assuming that a dated tag guarantees present function or compatibility.

**Ben:** That's what I've been trying to get everyone to write down.

**Tomas:** You're right. Put another stack of blanks beside the meter.

### Board

Two candidate authored work orders: one core repair (Q2) and one alternate or optional request (Q5). Display the requester, symptom, status, and known requirements. If one scenario is not actually supported by the Toolkit, omit it or change the prop honestly rather than simulating a repair in prose.

Player may take a job, walk straight to free lab, inspect another part, or leave. Ordinary work never expires solely because the player chose to explore.

## 6. Encounter Q2 — Fix Something That Matters

**Primary request: A Light for the Stores Desk.** Rowan's small low-voltage lamp no longer works reliably. The stores desk remains usable; this is an ordinary repair with tangible quality-of-life benefits, not a contrived life-or-death timer.

If the actual M3D load/continuity case cannot honestly represent a lamp, use an existing low-voltage load, test accessory or compatible fixture and adapt the recipient and visual payoff. This is important: exact fault topology, values and compatible replacement parts must come from the existing simulation. Do not build a second simulation for the sake of this narrative prop.

**Ben:** Rowan's note just says "stops working." That's not much to go on.

**Tomas:** It's enough to start. It's not enough to order a part.

### Playable loop: examine → predict → test → revise → verify → record

| Beat    | What the player actually does                                                           | Knowledge and feedback                                                                                |
| ------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Inspect | Read equipment label and symptom; examine available circuit/connection state            | Distinguish symptom from diagnosis; identify applicable ratings                                       |
| Predict | Choose plausible explanations and a test that could separate them                       | Recall and apply concepts before hints reveal what to try                                             |
| Measure | Use supported virtual meter/test setup, observing safe simulated measurement conditions | Relevant readings from the authoritative model; understand what a meter result does and does not show |
| Revise  | Compare data with prediction and inspect a second point as needed                       | Wrong but safe prediction is recoverable; change hypothesis based on evidence                         |
| Address | Choose supported compatible repair or document missing component                        | No imaginary allocation or automatic consumption                                                      |
| Verify  | Use existing test/operating check after intervention                                    | Measured functionality, not just clicking a correct part                                              |
| Record  | Assemble brief note from actual observed data                                           | State fault, action, verification and limitations; no rote transcription                              |

Illustrative authoring pattern (not fixed data): if a compatible existing case has normal supply conditions but no intended load current and an isolated broken connection, the result should lead to investigating the interrupted path rather than replacing the supply at random. If the M3D case behaves differently, alter the dialogue and hypotheses accordingly. Do not infer a diagnosis from absent current alone.

All work is simulated. Never require real mains repair, opening hazardous batteries or live resistance/continuity testing. Use the existing safety model and ensure safety constraints cannot be bypassed by dialogue. A later technical-content review should validate the actual learning examples before the public alpha.

### Dialogue by player action

**Ben, first inspection:** Is it the part that's bad, or is it something between the part and the supply?

**Tomas, after premature component choice:** We can try it if it's suitable. I'd rather know why the last one didn't work before we spend another.

**Ben, if the player changes their hypothesis after a measurement:** That rules out what I thought it was. Useful.

**Tomas, after a safe verified repair:** There. That's something we can put our name on.

**Tomas, after correct diagnosis but missing compatible part:** Good measurement. Bad inventory. Write down what we actually need.

**Player, possible responses to verified outcome:**

- "Let's get it back to Rowan."
- "I want to write down the test first."
- "Ben, want to try something similar?"

Do not ask the player to lie or exploit the system for rewards. A failed verification returns to diagnosis. A legitimate unresolved diagnosis can be left as deferred, the work remains visible, and the recipient receives a truthful update if contacted. A deferred job does not count as repaired.

### Sample work card

The card is generated from actual domain events rather than being a checklist of predetermined answers:

- Requested: Rowan; stores desk light.
- Symptom: Intermittent operation (or actual authored symptom).
- Observed: [instrument readings with context].
- Finding: [supported measured finding, or unknown].
- Action: [actual intervention or part needed].
- Verification: [performed result, or not yet verified].
- Status: Awaiting return / deferred / verified as applicable.
- Contributors: [people who actually performed/assisted].

Keep the original observation and resolution distinct from later practice. Allow revisiting the note at the bench or from an appropriate notebook surface. It is a service record, not new global historical evidence.

## 7. Encounter Q3 — A Method, Not a Miracle

**Placement:** Optional follow-up when the player has performed or observed an appropriate first case and Ben is available. Available through the board/bench after a short fictional interval; don't require the player to log out or wait 24 real hours.

### Opening

[Ben calls from his bench. A second supported case has the same reported symptom but a changed underlying condition.]

**Ben:** Can I do the next one?

**Tomas:** You can if you tell me why you're doing it.

**Ben:** I was going to start with what we did yesterday.

[If both happened during the same day, use "last time."]

**Player:**

- "What would make you think it's the same fault?"
- "Let's compare what you've measured so far."
- "Tomas, can we work through this one together?"

This is the opportunity for transfer, not memorization. The first solution must not work unchanged simply because the symptom is familiar. Bind the changed scenario to an actual supported M3D variant. If none exists with the required contrast, use a different supported case that tests the same reasoning concept, and change the dialogue.

### Interaction

1. Ben proposes an observation or test. The player chooses a useful next question or predicts what a particular result would imply.
2. An actual virtual instrument result is generated by the supported case. Ben can communicate it rather than forcing the player to repeat a click if this is an authored observation mode.
3. The player interprets the result or selects another test; a changed condition challenges rote repetition.
4. The case is verified through its real test criteria; if the diagnosis remains incomplete, mark it so.
5. A compact procedural note records the transferable method, not a universal answer.

**Ben, upon the relevant contrasting result:** Same symptom. This one isn't failing in the same place.

**Player:** (Choose a relevant supported follow-up: check supply behavior, compare equipment label, or examine completed tests.)

**Tomas:** Here, let me—

[He reaches toward the meter and stops. He moves back enough to give Ben the space.]

**Tomas:** No. Tell me what you're looking for.

**Ben:** Something that tells us which explanation still makes sense.

If verified:

**Ben:** Right. The old fix wouldn't have done a thing.

**Tomas:** Good. Put the method on the board. One of us ought to be able to get lunch without being indispensable.

If not yet verified:

**Tomas:** You've narrowed it down. Write down how far you got and what you haven't checked. We'll pick it up there.

**Ben:** Better than writing "tested."

### What is actually assessed?

- A player-selected prediction, safe measurement and interpretation can contribute to existing learning evidence when they correspond to actual assessed work.
- An NPC's authored demonstration can support learning without proving player competence. Never count watching Ben press controls as the player's independent mastery.
- A guided resolution remains guided; optional hints are not a relationship penalty.
- If Ben independently repeats a method using an actually verified modeled case, the story can credit his result. Do not confuse that with an unaided player assessment.
- Later changed lab scenarios offer retrieval and transfer opportunities under the existing learning system.

### Optional follow-up: Something Returned

At a later game-world visit, Ben has been able to use the documented method again, **only if the underlying repeat actually took place and verification succeeded**. If not, he may instead ask for another practice case.

**Ben:** I put the note back on the board after we used it. I added the part about what the first reading doesn't tell you.

**Tomas:** See? Now it's two people who know. We should have tried that years ago.

This is deliberately the beginning of a longer apprenticeship, not Ben's graduation. A future General chapter can show a procedure reproduced at another station. Do not pre-award that future event.

## 8. Encounter Q4 — Return Something Useful

Separate successful functional testing, pickup/custody, delivery and the recipient's acknowledgement. Reuse the settlement-quest architecture from 4A rather than a bespoke button that marks every event complete.

### At Quarry

[The verified item is tagged and placed on the return shelf. If the existing game supports delivery by the player, they collect it. Otherwise schedule or record an actual supported transfer; don't claim delivery solely because it is ready.]

**Ben:** I left the test note with it. Just in case.

**Tomas:** Good. A repair is not very useful if it never leaves this bench.

### At Millcross

[Only after actual receipt. Rowan turns on the lamp if that is the verified prop. The desk art gains its lit state where appropriate.]

**Rowan:** Well. That's better than holding the ledger up to the window.

**Rowan:** You know, I don't mind the work. It's the trying to do ordinary things the hard way every day that gets to you.

Options:

- "Ben helped me with it." (Only if he actually helped.)
- "Let us know if it starts acting up again."
- "Anything else you need?"

**Rowan, if shared credit is mentioned:** Tell Ben thank you, too.

If the case was deferred and the player reports it:

**Rowan:** All right. At least I know what to look for now. Put it on the list; I'll manage here.

If the device is only awaiting collection, no light change or delivery acknowledgement. Other requesters get equivalent context-sensitive dialogue tied to actual handoff.

No unlimited loot, currency shower or arbitrary reputation points. The useful object in the world and the person's acknowledgement are the primary reward. If an existing earned compatible item upgrades Northlight, it appears in the shack only after allocation/receipt and installation as applicable. No free spare simply for completing dialogue.

## 9. Encounter Q5 — A Spare Worth Carrying

Optional follow-up and seed for the persistent workshop loop. Keep this small for Alpha 4C. If two genuine nonurgent jobs are available, the player can choose order, leave a pending request, or work on both when resources permit.

Sample requests (select one supported case rather than implement all):

| Request                | Character    | Existing practical system                              | Success outcome                                       |
| ---------------------- | ------------ | ------------------------------------------------------ | ----------------------------------------------------- |
| A Suspect Load         | Tomas or Ben | Safe voltage/current/resistance and load case          | Qualified test result, usable or deferred work        |
| A Better Match         | Nia          | Existing antenna/feed-line/SWR exercise                | Measured match and its limits, appropriate next step  |
| A Signal Worth Hearing | Imani        | Existing selectivity/passband or interference exercise | Qualified observation about the actual modeled signal |
| A Useful Test Lead     | Ev           | Existing component/instrument case, if supported       | Verified accessory returned or installed              |

Example dialogue for an antenna case:

**Nia:** Somebody brought me this and said it was a good antenna. I'd like to know what "good" meant.

**Tomas:** Good question. Tell me what it measures like first.

The resulting report must not equate matching alone with successful radiation, reliable range or successful communications. Require separate applicable operational checks for any coverage claim. If a filter case is chosen, don't claim every source of noise can be removed by selectivity.

If the player received an authorized technical manual copy from Imani in 4B, and it is genuinely applicable, Ben may offer to record a reference to it. Otherwise do not silently grant a manual or imply historical discovery.

Reserve the larger "One spare, two repairs" dispute for General/C5–C6 when co-op resource allocation can be meaningfully explored. In Alpha 4C, don't manufacture scarcity to create a choice. If stock actually prevents both nonurgent jobs, the cooperative retains allocation authority while the player supplies evidence and chooses which feasible request to help with.

## 10. Learning by doing: preserving the Technician curriculum

The narrative changes why a player uses a tool, not the authoritative physics or assessment logic.

| Technique              | Implementation in the encounter                                                                    | What to avoid                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Retrieval practice     | Make a tentative prediction from the symptom before offering a useful hint                         | Re-display the previous answer in the question                  |
| Elaborated feedback    | Meter result confirms or conflicts with the hypothesis; Ben and Tomas explain why it matters       | Merely flagging a click correct/incorrect                       |
| Variation and transfer | Same symptom, different underlying cause (or same diagnostic concept in a changed supported case)  | A reskinned duplicate with identical correct answer             |
| Interleaving           | Alternate a practical repair, logging, an RF task and communications within existing opportunities | Forced random activity ordering or entirely new exercise engine |
| Fading support         | Optional demonstrations and hints early, independent attempts when player chooses                  | Penalizing a player for using hints                             |
| Spaced retrieval       | Later in-game request or real-time practice reminder via existing review logic                     | Locking story progress behind a real-time cooldown              |
| Authentic context      | Readings, equipment labels, source-aware notes and return verification                             | Typing a displayed answer into an unrelated quiz                |

Preserve all existing Technician objective pathways, terminology, lab, readiness assessment and free experimentation regardless of optional quest participation. Confirm actual coverage against the existing mapping; don't claim that these few quests alone teach the whole syllabus or that a player is licensed by reaching the end.

## 11. Encounter Q6 — The Basin Is Listening (T10)

### Eligibility and pacing

Offer the epilogue after the appropriate existing Standing Watch completion. If necessary, use a genuine subsequent in-game operating window/morning transition rather than packing everything into the same night. Finish/review the existing watch without rewriting its signed original log; practice can occur separately.

No all-quests requirement, collectible requirement, mandatory M3D lesson or real-world exam. The player can end the arc now, return to a previous settlement, complete a pending work order, or engage the closing scene later. If they finish early, optional tasks remain available afterward.

Scene entry is a deliberate player action, e.g. seeing an upcoming ordinary check-in on the station board and selecting "Join the next check-in" or "Listen to the next check-in." No accidental ending for opening the map.

### Act I — The station that changed

[Return to Northlight. Match the light to the current game-world time. Compare familiar composition and radio with the opening; show only equipment, contacts, repaired objects, pins and notes actually earned. Ev is at the bench or nearby, not supervising every dial movement.]

**Ev:** You know, the first night you were here, I wasn't sure that set would work again.

**Ev:** Last time I looked, we had more on the board than we could fit on one page.

[Use the second line only if the board state warrants it; otherwise "At least we've got a place to start."]

**Ev:** There's a check-in coming up. Want to take it, or shall we listen?

Options:

- Operate the check-in through the existing valid radio procedure.
- Listen to a capable established operator handle a real routine exchange.
- Not yet; return to normal shack activity.

Operating does not mean bypassing signal paths, equipment configuration, reception quality or actual access. Listening to an NPC does not auto-credit a missing objective. If the next planned path cannot currently support contact, use actual available alternatives or offer to wait for a valid operating window in game. Never play fictional live dialogue as though a failed link worked.

### Act II — A small, ordinary exchange

The content of this contact is deliberately ordinary: routine status, receipt, or scheduling the next watch. No emergency, villain broadcast or exposition monologue. Only one or two voices are needed, selected from actually established reachable contacts available in the relevant window.

**Nia (verified route and actual fallback):** Riverbend checking in. Next watch is on the board. We've got a fallback if it's needed.

**Nia (fallback not yet verified):** Riverbend checking in. We'll check the alternate path next time.

**Rowan (confirmed arrival; Rowan informed; work plan posted):** Riverbend confirmed all four arrived. We've put the work plan up.

**Rowan (confirmed arrival; Rowan informed; no posted plan):** Riverbend confirmed all four arrived. That's one promise we can mark complete.

**Rowan (actual agreement known but collection is pending):** Four are agreed. Collection is still pending. I'll let you know when it changes.

Use a different ordinary follow-up if Rowan has not been informed or actual seed state differs; do not have Rowan know delivery or landing just because the player does.

**Tomas (verified changed-case reproduction actually occurred):** That method of yours worked on the next one too.

**Tomas (initial case verified only):** The first one's tested. We'll take the next one when the bench is free.

**Tomas (deferred repair and communicated finding):** At least we know what we're waiting for. I'll let you know when it turns up.

**Imani (actual relevant copy/report handled):** I've logged the source and the date. The original is still here.

These are alternative candidate snippets, not a mandatory roll call. Maintain station identification, actual message ordering, existing conventions and sound/caption parity for any on-air transmission. In a listening scene with no valid link to a particular NPC, omit that NPC. In a player-operated exchange, require actual readback or contact confirmation where applicable, and allow retry or qualified pending state.

First Contact was extraordinary because a voice answered. This time a voice answers because someone expected a check-in and the player helped build a reliable routine.

### Act III — Ev's hand

[An established operator completes a routine exchange without needing Ev to intervene. Depending on the selected path, this is the player or another capable operator.]

[Ev begins to reach for the microphone.]

[She stops.]

**Ev:** They've got it.

[She sits back. A short pause and the sound of a cup set down. No mandatory unskippable wait.]

**Ev:** Tea?

Player choices:

- "Make it two."
- "I want to listen a little longer."
- "What's on the board for tomorrow?"

If player responds with tea:

**Ev:** I'll find the other cup.

[The second chair is available. The bench remains in use.]

If player wants to listen:

**Ev:** All right. I'll leave the light on.

If player asks about tomorrow:

**Ev:** Nothing that can't wait until morning. We'll take a look then.

[If there is a truly scheduled current obligation, adapt that last line rather than denying it.]

No speech about saving the world; no permanent withdrawal from Ev's role; no implication the region can operate without every existing expert. This moment pays off Ev's arc in 4B by showing a small act of trust instead of repeating her reflection.

### Act IV — End marker and tomorrow

Return to the persistent Northlight interface. Mark the Technician campaign narrative concluded with a quiet title:

> THE BASIN IS LISTENING

Consider a concise recap in the actual station log or wall map, showing real outcomes rather than listing every possible achievement. If the player has taken only main campaign paths, the core emotional closure still works: first voice, established contact, shared watch, next contact on the board as available. Optional quests add specificity, not permission to finish.

A persistent optional follow-up can be offered afterward: a known station's next check-in, a changed repair at Quarry, a message-copying opportunity, or simply leave the receiver available. A weak unidentified receive-only signal is an optional final invitation if supported, not an obligatory cliffhanger or a new major evidence entry. No identity, origin, currently operating central authority, confirmed Westreach contact or promise that the mystery can be solved in this alpha.

**Post-campaign affordances:** Free lab and exploration, existing Toolkit, legitimate requests and pending deliveries, voluntary spaced practice, explicit Technician exam-readiness review (separate from narrative completion), future campaign placeholder only if consistent with the game. Do not start General/HF progression automatically.

## 12. Ending state examples

| Actual state at epilogue                                     | What the player experiences                             | Forbidden inference                                |
| ------------------------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------- |
| Main campaign only; standing watch done                      | One legitimate routine contact and Ev's trust beat      | Quarry repaired something the player never visited |
| A4A agreement reached but delivery pending                   | Accurate pending status if shared with the speaking NPC | All seeds landed                                   |
| Confirmed delivery; Rowan knows; plan not posted             | Acknowledgment of receipt                               | Planting or work plan already posted               |
| Initial Quarry case verified, not yet returned               | Tested item awaiting return; no changed recipient prop  | Delivery or recipient gratitude                    |
| Initial repair deferred                                      | Truthful finding and pending work                       | Repaired device or independent mastery             |
| Ben's changed case guided or observed                        | Accurate contribution and learning mode                 | Player solved independently                        |
| Ben's changed case verified and independent role established | Creditable repeat and shared procedure                  | All workers fully trained                          |
| Epilogue already seen; later optional quest completed        | New world state and relevant follow-up dialogue         | Re-run entire ending or erase first completion     |

The story should never imply an unobserved community event happened in order to manufacture an emotional payoff.

## 13. Architecture and release boundary

Reuse the 4A quest architecture and the 4B narrative/evidence integration. The quest layer refers to authoritative technical case results, acquisition and delivery events, established contacts, source records, and world clock. Do not duplicate them in separate booleans where they can become inconsistent. Stable IDs and actual observed events determine dialogue and visible scene props.

Minimal new narrative state may track selected work-order assignment, seen dialogue, deferred follow-up, explicit story-ending completion, and the chosen closing response where useful. Work orders distinguish requested, in progress, diagnosed, allocated, verified, awaiting return, returned and deferred when appropriate. Use existing domain state if those distinctions exist already. Repeated practice must not replace a first signed watch log or completed work-order history.

Maintain same-version save/restore validation and consistent retry/resume behavior at each encounter. Jimmy permits breaking prerelease save compatibility until the first public alpha; no elaborate old-save migration requirement here. An incompatible save must be presented clearly rather than silently overwritten. Static hosting, local persistence and assets with no runtime network dependence remain requirements.

**Core delivery:** Quarry illustrated environment and Q1; one complete Q2 job using existing simulation; Q3 changed-case collaboration and Tomas/Ben beat; Q4 actual return/defer consequence; Q6 state-aware epilogue; preserve M3D and the ongoing free-play loop.

**If capacity allows:** One genuinely distinct short Q5 request, optional later Ben check-in, modest ambient and character voice audio matching prior direction, authorized public manual reference, one earned visual bench/recipient change per actual outcome. Core scene/ambient treatment should match the quality established for other settlements; speech is not a substitute for captions.

**Defer:** New electrical engine, extensive procedural crafting, commodity economy, randomized scarce inventories, detailed co-op voting, unrestricted AI dialogue, forced daily task loop, traveling technician simulation, new global evidence beyond existing Technician conditions, and any General campaign reveal including later replay provenance. No new E10+ evidence or implied resolution of the Silence.

### Candidate playtest journeys

- Fresh main-line player completes watch, skips all optional Quarry jobs, concludes the campaign, then enters Toolkit and optional work.
- Player visits Quarry, repairs a device, leaves before delivery, returns after save/reload, delivers, and sees the appropriate prop and acknowledgment exactly when earned.
- Player finds a real unavailable part or cannot verify a repair, defers, informs requester; neither end marker nor learning system misstates repair.
- Player with hints works alongside Ben, sees an honest result; guided evidence remains distinct from later independent practice.
- Player selects a changed case and observes a contrast with the original; a repeated answer without supporting measurement fails, but safe mistakes are recoverable.
- Player declines the epilogue, continues normally, later joins a valid operating window; first completion is durable.
- Player chooses listen-only; valid NPC dialogue and same narrative ending, no fictitious player mastery.
- Player with an unavailable path attempts check-in; recover/schedule rather than magically receiving a voice.
- Old prerelease save handling is explicit; new-format save and resume preserve technical facts, state and actual delivery.
- Verify sound-off, keyboard and caption routes are equivalent, and no required learning objective is inaccessible from standard lab or independent of optional story.

End the first campaign with a reason to care about these people, not merely a reason to study for another license.
