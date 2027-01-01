# Neighbors Across the Basin

The original seed agreement opens two optional roads on the Basin map. Take either road first. Bellweather, Standing Watch and the workshop keep their previous prerequisites.

![Rowan greets Northlight beside the four blue tags](alpha-4a/mill.webp)

## Four Bags, Not Six

At Millcross, talk to Rowan, compare the public tally with the blue tags and offer the mill yard as the pickup point. The ledger shows when Rowan acknowledged the split. Six offered, four requested and two retained stay fixed. Nobody can reallocate the reserve.

Leave the job pending and resume at the mill, or arrange the next cart with Nia. She can confirm it at the landing. To call instead, operate from Northlight or Alder Ridge. Tune in, choose **Listen for Riverbend**, then **Identify and ask for a mill cart**. Read back the count, place and time. Replay keeps any gap. A repeat needs a working two-way path. A guided reveal counts as help even if you later book in person, miss the cart and ask again by radio.

The traffic desk also asks you to listen before a relay or direct check-in. Retune or move to the next watch and you’ll need to listen again. Listening alone earns no two-way contact.

| Record | What changes it |
| --- | --- |
| Agreement | The first acknowledged return message in [Messages That Matter](../src/echoRecord.ts). Practice traffic has its own copy. |
| Proposal | Rowan and the player agree on staging after the player checks the tags and stores board. |
| Confirmed window | Nia books noon the following day in person or acknowledges an accurate readback. An unconfirmed radio offer expires at midnight. |
| Collection | At Millcross, wait for the crew and witness loading between noon and 12:30. At 12:30 an unused slot lapses. Ask Nia again. The sacks stay safe. |
| Delivery | After pickup, the road takes 45 simulated minutes. Inspect the landing tally at Riverbend. Match the four returned tags to the receiving crew's signed count. Only verification updates both boards and Northlight's log. |

The original landing watch gives loading instructions. The hold at North Landing belongs to Standing Watch. Neither records a pickup. Waiting, travel and a successful call cannot sign the crew's tally.

![The same counter after pickup, with empty crates and Rowan acknowledging the verified delivery](alpha-4a/receipt.webp)

## Two Routes, One Promise

Ask Nia to plan for a silent repeater. Review the original simplex landing exchange if the crew already checked in and Rowan acknowledged it. Otherwise test Riverbend direct at your own rig. Choose **Listen for Riverbend**, then **Identify and test fallback**. Only a weak signal in either direction on simplex can justify filing a limitation with Nia. If the crew is off watch or you have the wrong mode, squelch or offset, the check stays open. Wait for the next watch or adjust the rig and try again. Nia can keep the relay plan if you file a limitation. Reopen it to try again.

Agree on a fallback at Riverbend. **A Second Pair of Ears** offers one more check from the other operating site. A second call from the same site cannot satisfy it. The map still estimates current conditions, while the boards retain the time and site of actual calls.

![Nia at the dispatch desk, with the crew and the schedule behind her](alpha-4a/river.webp)

## How the encounters fit together

[Encounter definitions](../src/encounters.ts) pair a stable ID and speaker with a greeting, responses and a choice function. For example, `visits.Millcross` uses `four-bags` and `millChoices`. Its `load` choice can appear only during the booked window. `visits.Riverbend` uses `two-routes` and `landingChoices`. The gate conversation depends on Rowan's actual acknowledgment. Entering the scene records a visit. Answering the greeting records the meeting.

[SettlementScene](../src/SettlementScene.vue) uses [WorldScene](../src/scene/WorldScene.vue) for the painting, hotspots and equivalent action list. The [visit reducer](../src/neighbors.ts) rechecks the available choices before applying a typed action. The [shared log](../src/SettlementLog.vue) derives status from the same facts in both towns, the work board and the station log. The map shows travel time before departure. Both towns admit visitors from 06:00 until 21:00. If a trip would end at night, the map shows the wait until 06:00 before you set out. The return to Northlight has no such wait. Road times are authored, independent of RF geometry.

[Settlement radio](../src/settlementRadio.ts) uses the [regional assessment](../src/network.ts), existing call dispatcher and [phrase model](../src/reception.ts). Local speech uses the room playback path. The cart transmission uses captions, receiver effects and the same [readback controls](../src/Readback.vue) as other traffic. The first accepted radio copy supplies one [T2C observation](../src/region.ts). Guidance and correction survive a change of day. Reading a tally or adopting a historical route earns no independent credit. The fictional exchange gives no advice on US traffic privileges.

## Save compatibility

The [codec](../src/save.ts) accepts only the current development format. There are no migrations for earlier alpha builds. The [neighbors record](../src/settlementRecord.ts) starts with the first visit. The original traffic unlocks the roads.

A trip uses the existing region view. The rig stays at Northlight. Both towns block station actions until the player returns. Saves retain partial readbacks, route results and cart milestones. The current open conversation and audio position are temporary. Reopen a hotspot to hear a line again.

## Asset manifest

OpenAI image generation produced [Millcross](../src/art/millcross.webp), [Riverbend](../src/art/riverbend.webp) and the [empty crate layer](../src/art/empty-crates.webp) for this game. The last file contains only the changed corner. The [mixer](../src/scene/audio.ts) varies filtered wind and water noise by place. It does not simulate individual workers.

OpenAI Sound continued the established synthetic voices for the greetings and payoffs. The [four local MP3s](../src/scene/voice/) are `rowan-meet`, `rowan-receipt`, `nia-meet` and `nia-route`. The script lives in the encounter definitions. Edits trim pauses, match levels and adjust Rowan's speed. No source voices, generation services or external recordings ship. The new paintings and audio total 1,668,090 bytes. Screenshots live outside the site build.

## Verification and playthrough

The [project commands](../package.json) passed locally with 110 unit tests, the production build including type checking, and 68 Chromium tests using four workers. Workflow lint and the [CI document check](../.github/workflows/test.yaml) passed. Vite still warns about the main chunk exceeding 500 kB and strips misplaced annotations in Zod. There is no configured application lint, formatter or complexity threshold.

The [domain tests](../tests/neighbors.test.ts) exercise both visit orders, prior landing proof, duplicate actions, weak paths, correction, missed windows, independent receipt, malformed records and recovery. The [browser tests](../tests/neighbors.spec.ts) import a current signed watch, check keyboard focus and overnight waits, reload a deferral and export and import a partial copy offline.

I drove separate Playwright sessions against the production preview and inspected the screens and resulting records. These were scripted browser walkthroughs, without a human playtest panel.

- With sound enabled at 1230 × 840, I started at the fuse, made First Contact, restored Alder and relayed the seed exchange. Rowan acknowledged it on day 2 at 09:20. I visited the mill, deferred, reloaded, met Nia and requested a repeat from Northlight. At noon on day 3 I saw the load leave. At 12:45 I checked the receipt. I returned to Rowan and then made the second simplex check from the ridge.
- At 375 × 840 with muted audio, I imported a signed watch save and visited Nia first. The map showed the overnight wait and the landing opened at 06:00. The signed watch note distinguished the hold at North Landing from the mill pickup. I booked in person after checking the mill stock. The schedule showed an unverified delivery until I checked the tally. The numbered controls fit the viewport. [See the narrow layout](alpha-4a/mobile.webp).
- The first run exposed a stale tag inspection that undid pickup. The browser regression now checks for empty crates before the trip to Riverbend. A second issue let a fresh day clear help on the same message. The first readback now retains that evidence.

Physical touch devices, screen readers and browsers outside Chromium remain untested. The longest interaction on a phone is reviewing both records on the public board. A player can use the numbered shortcuts without opening the board again.

## Scope and next steps

The [settlement draft](break-squelch-alpha-4-settlement-quests.md) allows supporting actors and several fulfillment paths. Rowan and Nia speak for their crews here. One cart, a predictable noon slot and a separate receiving tally keep the case recoverable without a transport simulator. Radio watches follow their own schedules. The optional follow-up uses two operating positions instead of a second date-copying exercise.

Rowan's recollection points toward Bellweather without adding an archival source. For Alpha 4B, start with another authored scene and typed choices. Keep archive provenance in the existing investigation rules. Test first visits against both a fresh investigation and a previously filed chronology. The expanded archive, Quarry work orders, epilogue and General campaign remain outside this change.
