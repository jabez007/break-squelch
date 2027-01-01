# The Things We Remember

After Rowan acknowledges the seed count, open **Talk to Ev** at Northlight. Neither the cart trip nor the direct landing check is required. Ev offers her storm log. You can read it before leaving or when you return.

![Imani in the records room at Bellweather](alpha-4b/arrival.webp)

## The two requests

In **The Office That Stayed Open**, Imani explains why the reader matters. The duty register is on a cartridge and the reader buzzes. Ask about the dispatch boxes to hear her explanation again. For another lead, ask Rowan about the old requests at Millcross after proposing the mill yard. Only then can you tell Imani what Rowan said. Reading a receipt at Riverbend and showing it to Rowan are separate actions.

**A Receipt With No Delivery** pairs the current seed agreement with Quarry's D+14 request for spares. The left card follows the actual pickup and signed tally. Try marking the spares delivered or refused. Imani asks what supports that entry. Leave the outcome open to record the question.

![The signed tally beside Quarry's ledger](alpha-4b/receipt.webp)

The [narrative draft](break-squelch-alpha-4b-bellweather-and-ev.md) leaves the historical shipment unspecified. No acquired file ties Rowan's memory to a particular request. Quarry gives the player a real entry to examine without inventing a Millcross consignment, refusal or administrative decision.

## At the receiver

**The Ghost in the Receiver** starts with the blue case. Pencil in a hunch, measure the original setup and vary one thing at a time. The [receiver model](../src/echoRadio.ts) and [journey](../src/echoes.ts) still decide whether a measurement isolates a noise source, a frame checks out or a training beacon is in tune. The hunch is a temporary bench note. It carries no credit. The later dock check still requires its own measurements.

**The Next Bulletin** follows a verified packet. The folder contains an incomplete written record. Imani reads the surviving words for the archive. This preserves the existing source and avoids attributing a newly recorded voice to the historical sender. The [phrases](../src/investigation.ts) supply the journal text and captions. No omitted words occur in the audio. The player can stop or replay the reading. Filing it as archival traffic records E08. Playback never does. There is no live reply or repeat.

## Sources and limits

The [journal](../src/InvestigationJournal.vue) shows dates in the records separately from the times the operator filed them. The folder interval overlaps the request for spares. It cannot put those two events in order. Choose two records to inspect their texts, origins and limits together. One open comparison can stay in the notebook. The control says when a new pair will replace it.

![Original duty register and its carbon on the comparison desk](alpha-4b/carbon.webp)

| Evidence | Acquisition and scope |
| --- | --- |
| E01 | [Ask Rowan](../src/game.ts) after first contact. Only the acquired account of hearing the farm net appears. The later in-person recollection has its own date. |
| E02, first reception, E03 | The [original records](../src/story.ts) remain separate in the logbook. They cover the receiver supply, a heard signal and the two-way exchange. |
| E04 and E05 | The [regional log](../src/region.ts) retains actual path measurements and calls. The baseline has no separately acquired historical roster for Nia. This slice issues neither a new E04 nor a new E05. |
| E06 | Read the loaned repair ledger. It describes Quarry equipment, the D+3 exchange and the later request. |
| E07 | Decode the duty register. The marked carbon is a second artifact with the same origin. Either sheet can support a comparison with Ev's own observation. |
| E08 | Classify the fragment at Bellweather. The D+11 to D+24 filing range establishes neither an exact date nor present service. |
| E09 | Read Ev's log at Northlight with her permission. Discussing the unanswered calls adds attributed testimony. It cannot establish anyone's fate. |
| E10 through E18 | Reserved. No changes to the [history](break-squelch-silence-history.md) or later revelations. |

The original two supported local conclusions and technical tasks still complete Echoes. Carbon copies count once. Two descriptions of the same D+3 exchange can inform a reflection. Other pairs without a known connection can remain unresolved. Optional notes, conversations and shelf work have no passing score.

## At Northlight

In **The Blank Column**, sit with Ev or leave the book for another time. Compare her entry with Quarry's account. Plan a Riverbend round using Nia's fallback card or an earlier verified direct contact. The [desk](../src/BlankColumn.vue) estimates both paths for the next watch using the existing radio model. A favorable estimate alone leaves the test pending. The journal keeps the filing time. The card follows the next round and any new two-way contact. Riverbend switches to simplex only every fourth round. The forecast uses FM and open squelch with your antenna, placement and power. It leaves the radio untouched. Reopen **The Blank Column** to revise the plan before taking the watch. A plan neither reserves airtime nor completes a watch duty.

![Ev discusses the two accounts on a narrow screen](alpha-4b/mobile-ev.webp)

[The Chair Beside the Bench and The Morning After](../src/home.ts) use the station's actual paths and first signed entries. Ev distinguishes asking for guidance, working through corrections and independent operation. Later drills cannot rewrite that assessment.

**Something Worth Keeping** lets the player take one authorized copy of the public receiver card. Put it on Ev's bench to add a green tab to the shack and a reference to the field manual. The original stays at Bellweather.

## Implementation and assets

- [Settlement choices](../src/encounters.ts), [Imani's desk](../src/ArchiveDesk.vue) and Ev use the same typed [reply buttons](../src/DialogueReplies.vue). The [scene](../src/scene/places.ts) adds the index and public shelf to the existing painting. Filing records adds visible tabs. The existing mixer supplies Bellweather ambience.
- [Inquiry actions](../src/remember.ts) enter through the existing journey. The notebook stores the selected lead, dates, a pair of record IDs and a watch plan. It refers to existing sources and commitments. The [record checks](../src/echoRecord.ts) validate order and prerequisites without recalculating old radio conditions.
- OpenAI Sound continued the established Ev and Imani takes. The twelve new [local clips](../src/scene/voice/) total 509,568 bytes. Edits trim pauses, fade boundaries and match levels. The four fragments in Imani's reading contain only surviving words. The player hears receiver effects through the mixer and local dialogue through the room channel. The project uses the [existing asset terms](alpha-1.md#asset-manifest). No remote speech calls or generation files ship.

## Saves

The [reader and writer](../src/save.ts) accept format 5 only. No prerelease migration runs. An older local format pauses autosave and requires explicit restart or import to replace it. A newer checkpoint stays protected. [Storage](../src/progress.ts) still handles damaged current checkpoints and competing tabs. An invalid import leaves the active session intact. The reader checks the exact text of every archive entry against its source, including the carbon. Recorded measurements remain snapshots. [The format 4 fixture](../tests/fixtures/first-contact-format-4.json) is a First Contact export from Alpha 4A. The browser test checks that it stays protected until the player confirms replacement in Settings.

Before public alpha, select the released format as the first supported baseline. Keep an export from that release, test each planned conversion against it and preserve the original until validation succeeds. Announce the support window before shipping a breaking change. This is a release recommendation, not a promise to import internal builds.

## Verification

Local [project checks](../package.json) passed with 119 unit tests and 74 Chromium scenarios using four workers. Type checking, production build, workflow lint and the [CI document check](../.github/workflows/test.yaml) passed. Vite still warns about the main chunk above 500 kB and removes misplaced Zod annotations. There is no configured application lint, formatter or complexity threshold. The settlement and notebook validators remain the main places to review when adding facts.

[Domain tests](../tests/remember.test.ts) cover incomplete records, duplicate sources, unsupported conclusions, contact evidence, interrupted work, contradictory saves and the first watch. [Browser tests](../tests/remember.spec.ts) exercise both exchange states, deferred conversation, keyboard focus, muted touch controls, offline playback and reloading. They also compare a simplex-only morning with a normal round while the radio is set to AM with high squelch. [Echoes tests](../tests/echoes.spec.ts) cover export and import during the trip. [Save tests](../tests/contact.spec.ts) exercise explicit replacement and newer-format protection.

I ran separate scripted Chromium walkthroughs against the production preview with the network disconnected after installation. I inspected the screens and resulting records. These observations describe the interface. No outside players took a comprehension test.

- At 1440 by 960 with sound, I started at the fuse, repaired Alder, relayed the seed count and followed the dispatch lead. I played Imani's reading, compared the carbon, completed the training pass and asked Ev about the relay. Both predicted paths looked usable. With no direct contact on file, the card left the test pending. The next morning Ev read the 11:23 receipt. Reloading retained one signed log.
- At 1230 by 840 with sound, I started with the verified delivery and Rowan's recollection. The two requests were easy to distinguish once the signed count sat beside the missing receipt. The next round offered a previously verified Northlight route.
- At 375 by 840 muted, I started with the agreement alone, took the public card and deferred the conversation. After reload I read Ev's page, compared the D+3 exchange and filed a plan. The cards stack without horizontal scrolling. The comparison still takes vertical scrolling. The timeline folds away while editing so the source controls stay closer together.

I checked the exported voice clips and captions. Physical phones, assistive technology, Firefox and Safari remain untested. A human playtest should check whether players can explain why the receiver mattered, why the missing outcome stays open and why Ev wants another operator in the chair.

For [Alpha 4C at Quarry Exchange](break-squelch-alpha-4c-quarry-and-epilogue.md), reuse the reply controls and evidence checks for specific workshop interactions. Keep any new apprenticeship decisions distinct from repeatable repairs. Quarry's expanded quests, the epilogue and later licensing campaigns remain deferred.
