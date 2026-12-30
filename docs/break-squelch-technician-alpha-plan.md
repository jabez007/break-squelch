# Break Squelch — Technician Alpha: From Training Simulator to Game

**Design and delivery proposal · Draft 0.1 · 2026-12-30**\
Companion to the GDD, the authoritative history of the Silence, and the settlement and character dossiers. User playthrough feedback after M3D is the primary evidence for the experience gaps. This plan proposes a release pivot; it does not change historical canon, licensing requirements, existing story IDs or code. Milestone 4 (Across the Divide / General campaign) is deferred until a satisfying Technician alpha is ready.

## 1. Release goal and scope

Deliver a self-contained, story-first, single-player browser RPG covering the Technician-focused arc through Standing Watch, with optional Operator's Toolkit activities, exploration and a satisfying ongoing life at Northlight.

The criterion from the GDD is not merely exam coverage: someone with no interest in a license should want to keep playing. The first contact succeeds at this because repairing a radio produces an emotionally meaningful answer. Every later session should create a similar sense of discovery, accomplishment, responsibility or anticipation. Do not mistake making existing pages prettier for solving the experience problem.

M3D reports activities mapped to the 92 Technician syllabus clauses. That is traceability, not demonstrated effectiveness, independently verified coverage quality or expert-reviewed accuracy. Keep the matrix and assessments intact; specialist review of regulations, safety and measurement models is a parallel alpha release gate, not a claim of completion. No exam pass gate. Explicitly identify unresolved validation rather than advertise validated preparation.

US Technician privileges include limited HF activity; General expands the available segments and modes. Keep existing validated Technician HF material and optionally include a small receive-only distant-signal teaser. Major HF simulation, multi-region HF storyline and General curriculum remain out of alpha scope. Verify actual privileges and permitted emissions against current Part 97, not fictional arrangements; see 47 CFR 97.301 and 97.305 and associated rules. No real transmission.

### User-reported strengths to preserve

- First Contact's sequence of receiver repair, first voice, microphone repair and two-way exchange; Rowan's emotional reply.
- Warm, specific writing and striking shack/depot illustrations.
- Puzzles that reward real observation (meter diagnosis, path over the ridge, source comparison).
- Existing learning evidence, optional exams, deterministic radio/circuit simulation, offline operation and saves.

### User-reported experience priorities

1. The world disappears after First Contact: later places have no scene art or meaningful arrival.
2. A game about radio has little audible radio; the first voice is not given a dramatic moment.
3. Control complexity jumps after chapter one.
4. Message copying is clerical rather than communication under uncertainty.
5. Character identity, relationships and visible shack changes are weak.
6. The story takes place in nearly one in-game night; few satisfying reasons to return.
7. The toolkit feels like studying.

## 2. Game identity: an illustrated first-person environmental adventure

Recommended alpha direction: original painted 2D/2.5D, point-and-click exploration with interactive equipment close-ups, visible base progression, and a story-driven radio operating loop. Retain the established aesthetic. First-person point-and-click does NOT mean every action is a link to another page. The player is situated in a location with objects, characters, equipment, exits, ambient activity and a few meaningful interactions. Scenes are authored, compact and reusable. No requirement for continuous free-roaming world, avatar movement, combat or 3D models.

Northlight is the default in-game location. The player selects physical objects, not abstract application modules:

| In-world object          | What it opens                                                                   |
| ------------------------ | ------------------------------------------------------------------------------- |
| Radio on bench           | Tune, listen, transmit in simulation, contacts; close-up/mounted panel          |
| Workbench / meter        | Repair and free experimentation; close-up with actual simulated components      |
| Map on wall              | Plan excursions, choose known roads/sites, inspect regional contact status      |
| Station log              | Contacts, current watch, notes, commitments                                     |
| Folder/field manual      | Optional help, curriculum references, practice and readiness outside core story |
| Door / route             | Travel to an actual illustrated location or return                              |
| Visitors / message board | Character encounters and concrete requests                                      |

The game has a persistent scene, not a collection of routes. Keep a small HUD for time, power, current activity, accessible inventory, pause/settings and journal. Do not make essential controls hidden without labels: authored hotspot outlines, focus indication, keyboard navigation, text action list and touch targets provide equivalent navigation. Use world transitions, instrument close-ups and clear back-to-scene actions rather than a dashboard-first layout.

Alder Ridge: arrival shot, wind, ridge/relay building, equipment cabinet, terrain observation and portable operating position. Bellweather: approach/archive room, lights and room tones, damaged equipment, specific archival objects; evidence investigation originates from interacting with objects. Quarry Exchange: lived-in shop, visible tested/untested parts, Tomas and Ben, recognizable work orders. Millcross and Riverbend deserve visits in later alpha slices even if small: a common stores/meeting space and landing board. Larch Depot and Northlight remain recognizable. The art is not mere background decoration; it identifies objects, state changes, routes and consequences.

Avoid arbitrary hidden-object pixel hunting. Highlight interactable objects on request and provide accessible alternatives. Illustrations should be compositionally planned around interactions; layers or close-ups can show multiple equipment states without regenerating the whole scene. Character portraits or subtle animations are an efficient first pass, not mandatory full animation.

## 3. Technical direction: preserve the core, introduce a scene presentation layer

The existing simulation is an investment, not a prototype to discard. Keep TypeScript domain functions, world state, mission/evidence/learning and persistence as the source of truth. Keep Vue for semantic instrument interfaces, forms, accessibility, pause/settings, journal and optional exam/readiness. Add a single game-scene host for environment presentation.

Recommended evaluation: a bounded Phaser scene spike, comparing to the simplest layered Vue/CSS alternative as a control. Phaser provides scene lifecycle, rendering/input, scene-local objects, animation/tweens, camera and audio facilities. PixiJS is a valid lower-level rendering alternative if only scene rendering and hotspots are necessary. Do not adopt both. Three.js is appropriate if actual spatial 3D gameplay becomes a design requirement (walking freely, visually positioning objects in 3D); not justified merely to make the current game feel less like a web page. Choice is provisional until the spike demonstrates benefit. A coherent scene with strongly designed object interaction can work without a large engine.

Architecture:

- Core world/session command boundary: validated typed actions go into the existing deterministic domain, which returns outcomes/state. Engine, audio and overlays observe a read-only projection; no second mutable copy of quest, inventory, radio or evidence truth.
- A scene definition includes stable site/scene reference, art and required asset references, normalized hotspots/objects, close-up targets, overlays or variants conditional on authoritative state, ambient track and optional scripted cues. Do not encode curriculum grading in art scripts.
- Scene manager handles entry/exit, scene transitions, pause/focus, effect and audio cleanup, repeat visits and scene resume. Animation frame rate is not world time or assessment evidence. A cutscene effect cannot grant contacts or evidence independently of simulation. Narrative cues follow confirmed state events; replaying a cinematic is not replaying a canonical achievement.
- Existing Vue instrument controls mount over, or replace an area of, the scene and return cleanly. Retain accessible real DOM controls and labels for tuning, dragging equivalents, data tables, text and entry. Do not draw the entire UI/text in a canvas at the cost of accessibility.
- Renderer frame loop only when needed; no continuous global physics or network simulation. Test modest laptop/mobile performance, resize, keyboard, touch, hidden-tab pause and reduced-motion.
- Integrate with Vite/GitHub Pages subpath and current service worker/cache. Version and bundle original/authorized assets, show progress, keep core scenes usable offline; optional audio can have equivalent text. Test fresh first load and offline resume. No WebGPU-required, realtime backend, external TTS or generative service in normal play. Preserve export/import and existing saves via explicit migration/policy; the presentation layer must not require a world rewrite.

Official documentation for engine evaluation: https://docs.phaser.io/phaser/concepts/scenes ; https://pixijs.com/guides/components/renderers/ . Pin an appropriate supported version after checking project compatibility and actual bundle/device behavior. Engine is not a success metric; player experience is.

## 4. Radio as an audible and visual event

Original recorded dialogue and local audio effects should be first-class assets. Begin with Ev and Rowan, then Nia, Imani, Tomas and key supporting lines. Use consistent original character voices with rights to redistribute. Distinguish clean source dialogue and in-world radio processing. Avoid importing unauthorized radio recordings, voices or copyrighted music. Ambient sound matters more than music.

For First Contact, preserve existing dialogue, simulation progression and evidence: when the tuned radio produces the first valid reception, static resolves into Rowan's actual line, with meter/activity response and legible caption. When the player completes the valid two-way exchange, give Rowan's emotional reply its own deliberate beat. Let a short pause and Ev's response land before returning attention to the next task. Provide skip/replay and reduced-motion, never lock an important input after the player requests skip. Preserve exact first-reception vs E01 testimony vs E03 distinction. No audible claim before RF result, and no plot-only button that overrides path physics.

Audio architecture: single mixer or compatible integrated scene audio layer with separate voice, radio/noise, ambient and UI buses, independent volume, master mute and caption preferences. On first start offer Play with sound / Play muted; use user gesture to unlock browser audio; remember preference. Audio files package locally with asset metadata and offline behavior. Narration is not dynamically generated at runtime. Radio effect parameters derive from simulation state (passband, signal-to-noise, interference, selected signal and relevant models); clean samples may be filtered/gated and mixed with deterministic, bounded noise/dropouts. Explicitly label representative behavioral simulation rather than RF laboratory fidelity. No excessive or sudden harsh audio by default. Ambient signature differs per place and time (Northlight room/rain, ridge wind, Bellweather quiet interior, Quarry workshop). Audio playback/skip must not alter the educational grading or canonical outcome.

## 5. Progressive disclosure: one reason for each knob

The Regional Network environment should introduce an operating problem, not display every available parameter first. Telescope from a familiar physical action to a useful new one.

Example progression after First Contact:

1. The player hears or misses a known local contact. Show familiar tuning, PTT, squelch and basic signal indication.
2. They try a direct path. Show antenna position/polarization or terrain clue when it matters.
3. They inspect the ridge repeater. Explain receive/transmit offset in the context of that actual equipment; reveal its control.
4. The path exists but access fails. Introduce access tone/configuration and observable effect.
5. A viable alternative needs higher placement or different antenna orientation. Let them compare paths, then optionally inspect path loss, diffraction and other engineering values.

Exact order follows actual current scenario mechanics. Never require a misleading wrong answer or fixed failure if a technically valid solution already exists. Keep all objective coverage: alternative story path should still have a separate task that assesses repeater operation. Advanced mode and optional explanation/diagnostic details expose the same model without forced tutorial. Previously learned controls remain available. Do not silently automate operator judgment in independent tasks. Accessibility and free lab retain full instrument functionality.

## 6. Signal copying becomes a game

Use the current traffic desk and message contents, not a substitute typing test. Introduce transmissions composed of authored phrases/tokens with validated truth, realistic semantics and seeded impairment. The displayed text in normal gameplay reveals only the intelligible content under the same modeled reception conditions as the audio challenge. Example: "OFFER SIX ... BAGS AT ..."; player selects/enters heard information, explicitly marks unknown fields, requests a repeat or improves reception by adjusting the station, changing position or trying the agreed alternate path. No wrong-channel omniscience, unconstrained guessing or reward for inaccurate readback.

The text path must offer equivalent information, gaps, audio-independent signal indicators, replay/clarification, and full access to essential narrative. Use unambiguous authored fields and reasonable normalization rather than strict literal punctuation/typing. Deterministic impairments are generated/defined at token level and reflected in the prerecorded audio (mask uncertain content for both routes); never use speech recognition as a grading dependency. Fully intelligible paths legitimately allow easy copying, because good radio use should be rewarded, not punished by artificial noise. Optional assisted reveal records guidance; after success/recovery show the clear transcript. Critical content must never be irrecoverably lost because the player missed a window or cannot hear. Traffic acknowledgments are not physical delivery. Preserve M3A first seed agreement, repeated practice distinction and historical evidence identities.

## 7. Sessions, days, player identity and observable progression

### Loop

Wake at Northlight / discover a lead -> choose preparation or useful work -> visit a location or listen -> diagnose/coordinate/learn -> tangible outcome -> return to the shack -> new lead or upcoming watch. Aim for satisfying 10–30-minute sessions; optional longer experiments allowed.

Use simulated days, with weather/light and story-linked phase transitions, planned contact windows and visits. Do not have the entire arc occur in one night. Advance at safe narrative boundaries or explicit rest/wait actions, not real calendar or arbitrary countdown. Let the player progress now, not force them to wait until tomorrow in the real world. Reschedule missed windows, support manual save/suspend anywhere safe. No offline decay, missed daily rewards or streaks. Real time remains separate for spaced learning; older skills do not become unusable and delayed assessment is not earned by moving fictional clock. End sessions with a choice or unfinished lead, not a compulsory drill.

Player identity: optional display name/handle and motivation (find news, help neighbors, curiosity, useful skill), optional accessibility/experience preference. Not a real-world callsign/license, no personal data required. NPCs may acknowledge name or chosen intention without assuming family tragedy or expert background. Prior real radio knowledge can skip teaching, not narrative discovery. Keep identity lightweight, no stat leveling or forced character creator.

Visible shack upgrades: repaired receiver lights, working microphone, new antenna/feed line, better test gear, labelled parts, map pins/contact status, a photo/note/verified delivery record, a second chair/visitor's equipment and eventually an independent watchkeeper. Add layers/variants to existing painting. Reflect actual world state, useful capability and earned outcomes; training repeats never create unlimited scarcity rewards. Optional personal decorations and bench arrangement can improve attachment, but no furniture economy.

Meaningful choices are bounded authored outcomes: decide which nonurgent repair request to tackle first, which valid path to use, whether to offer optional help, who receives a public copy of a record, how to share a future watch. Existing core evidence and required training remain recoverable. Choice should produce an observable consequence (different visitor, delayed or completed repair, different contact plan, revised board) rather than a different flavor line only. No faction score, huge branching story or power to override community governance.

### Toolkit integration

Turn optional learning into encounters from familiar people: Tomas with a faulty load, Ben trying another repair, Nia needing an alternate watch, Rowan uncertain about a commitment, Imani seeking a source-aware copy. Give each an actual goal, character interaction and tangible result. The lab remains accessible for curiosity and the field manual/readiness/exam stay optional. Do not require interludes to cover every syllabus clause in one main path. Each mapped objective has an accessible meaningful learning/assessment route, with factual retrieval where appropriate. Reuse models and existing variants rather than multiplying minigames.

## 8. Revised delivery sequence

### A1 — A World You Can Enter (first implementation priority)

Bounded vertical slice, not global UI rewrite. Implement scene-layer spike with Northlight, then carry it through arrival at Alder Ridge and return. Use the established art plus new original Alder Ridge painting and Bellweather art/scene at least as a second location demonstrating reuse. If time is limited, integrate Ridge first and deliver Bellweather in an explicit follow-on before alpha. Add first contact voice beat, local room/radio ambience, audio preferences/captions and a progressive reveal of the existing early Regional Network encounter. Northlight scene must have physical object interaction, instrument overlay and return, not just background behind a page. Preserve original puzzles and data. Evaluate small-screen performance, keyboard/touch access, offline, no-audio fallback and scene lifecycle. Compare with the old experience in a real played path. No new campaign progression mechanics beyond what is needed for the slice.

### A2 — Voices in the Static

Implement common signal/audio presentation and information-copying challenge; deterministic matching audio/text gaps, clarification/repeat, no forced wait. Rework existing seed/landing, directed net and archive reception beats where appropriate; add character voice coverage for those existing interactions. Preserve outcomes, scoring and evidence.

### A3 — A Place to Come Home To

Implement player display name/motivation, persistent visual shack state, short world-day loop, reschedulable contact windows, upcoming leads and ongoing discretionary signal exploration. No real-time lockouts. Migrate existing upgrades based on authoritative saved facts only; no evidence backfill. Introduce small decisions with visible results, map arrivals, and a modest post-Standing Watch sandbox invitation.

### A4 — The People Behind the Voices

Flesh out Millcross, Riverbend, Quarry Exchange and Bellweather as lived settings. Build visits, recurring relationships and work-order encounters using existing story content and character dossiers. Integrate Toolkit with character stories, not a curriculum menu as default. Add a few tangible civic/repair results, while keeping optional experimentation and curriculum access. Deliver a satisfying Technician ending, optional ongoing local stories and a small unanswered signal as a future hook, without revealing C7 replay or starting the full General campaign.

### A5 — Technician Alpha release candidate

Parallel specialist/curriculum review begins now; resolve blocking technical, legal/safety or educational inaccuracies before public claims or release. Verify all objective-to-learning mappings still reach a useful learning activity and assessment after re-presentation. Review accessibility, asset redistribution permissions, packaging, performance, static hosting, offline behavior, save upgrade/export/import and crash recovery. Run playtests with people not studying for licenses, prospective licensees and experienced operators. Local-only voluntary test notes/exports, no mandatory analytics. Assess voluntarily returning, fun, confusion, actual task success and recognition of characters; record reasons for stopping as well as continuing. Compare conceptual pre/post or transfer where feasible; do not infer educational effectiveness from test coverage. No promised pass rate or exact retention threshold without data.

Proposed initial small usability gate: test with 5–8 uncoached non-license-motivated players (plus a smaller cohort of learners/operators), observe First Contact through Ridge and offer a natural stopping point with an optional next session. Ask whether they want to continue and why, then distinguish stated intent from voluntarily returning. Treat this as qualitative formative evidence, not statistically representative. Fix blockers and repeated usability/engagement failures, retest with fresh players. Confirm no accessibility or audio-only story gates. Release as clearly labeled alpha with known limits and feedback instructions; no backend required.

## 9. A1 handoff and acceptance

Before making changes: inspect actual integrated M3D source, record stable state/model boundaries and current UI/navigation, check the existing assets and rights, and establish a reproducible played baseline. Propose the smallest integrated change that demonstrates the desired experience. No framework migration for its own sake.

Deliver: small documented scene-presentation architecture, candidate engine decision with demonstrated tradeoffs, reusable scene/asset contract, first contact cinematic with original licensed/local voice assets and equivalent caption, arrival art and ambience for Ridge and Bellweather (as scoped above), contextual control reveal in early regional gameplay, playable offline vertical slice and tests.

Acceptance:

- Start, repair receiver, hear Rowan, repair microphone and complete two-way contact through existing real simulation; voice/caption follows actual stage; no duplicated or backfilled evidence.
- Start with sound or mute; replay/skip; keyboard and touch; accessible text actions. No required live mic, no remote service or licensing/IP risk.
- Move from Northlight to Ridge and return via game-world interactions; scene changes, objects, close-ups, audio and progression are coherent. Demonstrate second scene (Bellweather) using the same pattern where included. Preserve existing exits and alternate task paths.
- Required controls appear for concrete tasks; advanced mode can access appropriate current equipment controls; valid solutions not arbitrarily blocked. Existing learning evidence and deterministic physics unchanged.
- Scene lifecycle, resize, reduced motion, focus, app suspend, offline reload, current save migration/policy, export/import and relevant E2E/unit tests verified. Document measured bundle/load/performance results and any deviations from GDD targets.
- Record before/after playable evidence, not just screenshots. Identify what felt better and what remains; propose subsequent slice rather than scope creep.

The very first UI comparison should answer: does it feel like you are in Northlight, working on a radio, and actually going somewhere new? If not, changing renderer or adding more assets alone is not enough.

**North star:** The player returns to discover what is on the air and what has changed in their world. Learning is what lets them act.
