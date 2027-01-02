# Break Squelch — Alpha 5: Bring the Basin to Life

**Experience design proposal 0.1 · 2027-01-01**\
**Scope:** The Technician campaign, after completion of Alpha 4C.\
**Status:** Design draft, not an implementation handoff or a claim about the current source tree. The specific renderer, existing assets and interaction coverage must be audited against the completed Alpha 4C build before choosing implementation changes.

## 1. The objective

The Technician campaign now has the essential pieces: a station, a regional communications network, practical simulations, characters, settlements, an investigation, a watch, repair work and a narrative conclusion. Alpha 5 is about the quality of the experience between those pieces.

The original GDD test is still the highest priority: somebody with no interest in obtaining an amateur radio license should want to keep playing.

The distinction:

> The player should not feel like they are navigating an application that simulates being a radio operator. They should feel like they inhabit the world as a radio operator.

This is not a proposal to restart the game, recreate Alpha 1–4 or add a new content campaign. Audit and preserve the systems and assets already working. A5 fills experience gaps, unifies inconsistent presentations, deepens the tactile interactions and makes the existing narrative feel spatially and emotionally continuous.

**Proposed identity:** an original first-person illustrated 2.5D adventure RPG, with a persistent home station, compact explorable locations, authentic simulated equipment and a mystery that unfolds through acts of communication and repair. "2.5D" here means authored illustrated environments with layered depth, light, limited viewpoint changes and selectively animated objects; it does not require a continuous 3D world or a walkable avatar.

The player fantasy: being useful in a place where useful things are rare.

### Design pillars

1. **Presence:** Where am I? What can I see, hear, and interact with?
2. **Agency:** What do I want to do next, and how can I do it?
3. **Physicality:** Can I manipulate a piece of equipment and observe its behavior?
4. **Continuity:** Can I walk away, return, recognize a familiar place, and see the consequence of a choice?
5. **Humanity:** Can I remember these people as characters rather than sources of lessons?
6. **Integrity:** Are the physics, technical evidence, history, safety boundaries and learning claims still honest?

## 2. The interaction grammar: look, approach, act, return

Use one coherent game interface, rather than presenting game mechanics as separate destinations in a web application. The essential interaction loop works across Northlight, Alder Ridge, Bellweather, Millcross, Riverbend, Quarry and the Depot.

| Interaction level | Player experience                                   | Examples                                                 |
| ----------------- | --------------------------------------------------- | -------------------------------------------------------- |
| Room or site      | A coherent environment, anchored by place and time  | Look around the shack, inspect the board, see a visitor  |
| Object focus      | A close-up or modest camera transition to an object | Approach the radio, open a drawer, examine equipment tag |
| Operating view    | Controls and readouts that belong to that object    | Tune, test, repair, copy a message, annotate a log       |
| Return            | Back to the same room or meaningful last view       | See new radio indication or returned piece of equipment  |

Navigation within an environment is visual and contextual. The map is how the player travels, not primarily a chapter menu. The logbook records progress, not the main place where progress is performed. A hotspot opens a close-up or meaningful interaction rather than a link to a generic module with its own application navigation.

Maintain a consistent back/leave action. Escape, keyboard focus, touch and a visible back control must allow equivalent movement. Do not conceal essential actions in tiny hot areas, require pixel hunting, overload clicks with invisible modes or trap the player in an animation.

### Example: a morning at Northlight

The player resumes in the shack, not on a mission selection dashboard. The light matches the actual in-game morning and the receiver is in the saved state. On the wall are the map and the station board. Ev is present only if the current authored situation supports it.

The player sees:

- A scheduled check-in on the station board, not a modal reminder.
- The radio display and a quiet indication of power or activity if actually on.
- A repaired/added instrument or accessory only if acquired.
- A stack of notes and the open map with established contact markers.

They approach the radio. The viewpoint focuses on the radio's front panel. The previously known controls are available, with additional diagnostics one deliberate action away. The player tunes and attempts the scheduled exchange; if the station cannot be reached, the equipment responds accurately and the player has the usual alternatives. They log a confirmed receipt or a pending result, return to the room, choose a route on the map, and arrive at Quarry or Riverbend. On returning, that day's actual work is reflected in the area and log. No new major narrative sequence is necessary for this loop.

## 3. Northlight as the persistent home screen

Northlight should be the emotional and functional center of Break Squelch. The player learns its layout over time. Do not move familiar objects between scenes arbitrarily.

| Physical object         | What the player does                                        | State changes                                                                           |
| ----------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Radio and microphone    | Power, tune, listen, transmit in simulation, inspect signal | Indications, repaired/unrepaired microphone and receiver, current selected mode/setup   |
| Workbench and meter     | Use tools, examine components, experiment, troubleshoot     | Test gear acquired, actual device on bench, finished work tags                          |
| Wall map and routes     | Choose known locations, inspect paths or travel             | Known contact pins, confirmed vs uncertain connections, actual destination availability |
| Station board           | Inspect current leads, watch schedule, work commitments     | Real assignments, pending tests and deliveries, next contact                            |
| Logbook and records     | Review communications and source-aware evidence             | Actual entries, incomplete notes, original signed watch                                 |
| Shelves and inventory   | Inspect owned or entrusted gear, appropriate equipping      | Tested/untested condition, actual resources, installed vs carried equipment             |
| Second chair / visitors | Talk to Ev or present known characters                      | Actual narrative availability, shared responsibility                                    |
| Door and window         | Leave, see time-of-day and environmental cues               | World time, travel, weather only when supported                                         |

Use a small unobtrusive HUD: time when useful, relevant current activity, accessible journal/inventory/settings/return controls. Avoid permanent web-app sidebar, progress dashboard, badge clutter, duplicate page headings and repeated onboarding copy; keep essential navigation and status. Full screen is optional, not a requirement. Offer a compact accessible navigation/actions view with all available objects, not a second incomplete game. Menu surfaces can still behave like ordinary accessible HTML where appropriate.

### Viewport and visual hierarchy

Start from wide scene composition, then plan a touch/small-screen operating view. Anchor hotspots to the actual visible object and camera/fit transform. If a small screen crops a required object, pan/zoom appropriately or expose the equivalent action list. A compact portrait instrument layout is legitimate; do not shrink every knob and letter until unreadable.

UI typography, color, borders and textures should be consistent with industrial equipment, worn paper and the world art. Readability wins over imitation of weathered labels. Avoid a counterfeit consumer radio manufacturer's front panel; design original generic instruments and use real terminology.

## 4. Equipment: make simulation tactile, not decorative

### Radio operating view

The radio is a character in the game. It should have a consistent visual identity through First Contact, regional operations and Standing Watch. Changes in the station can add equipment, but elementary controls should stay recognizable.

Suggested control mapping (retain exact existing domain capabilities):

| Control                            | Physical presentation                                                    | Response                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Power                              | Latching switch or knob                                                  | Display lights, room/radio sound starts only when supported                               |
| Tuning                             | Rotatable dial, coarse/fine step selection appropriate to current radio  | Detented motion, frequency display, reception changes                                     |
| Volume                             | Physical knob or semantic slider                                         | Audio level only; does not alter technical signal or learning                             |
| Squelch                            | Physical knob with meaningful accessible readout                         | Receiver opens/closes according to modeled signal/settings                                |
| Mode, channel, offset, access tone | Realistic selectors revealed when needed                                 | Actual chosen values and supported repeater behavior                                      |
| Signal indication                  | Needle or bar response with understandable scale                         | Accurate presentation of the simulated signal/quality; no invented S-units or calibration |
| PTT                                | Momentary mic or radio control with non-momentary accessible alternative | Simulated transmit state and received outcome through the existing model                  |
| Log/readback                       | Physical pad/clipboard or integrated overlay                             | Actual heard information, clarification, send/confirm/retry via current system            |

A rotary dial can feel tactile while remaining a semantic keyboard-operable control; direct numeric input and step buttons must provide equivalent actions. Avoid forcing repeated rotations when the player knows the frequency. Pointer/touch release, cancel, loss of focus and page visibility changes release PTT or use a clearly bounded simulated send workflow. No live microphone permission or actual radio transmission. Existing guided messages and identification rules remain supported.

Do not create dummy knobs for technical settings the existing simulation does not model. If decorative hardware exists, do not imply it controls assessment. Do not change actual technical state just to produce feedback. For example, if receiver is left in wrong mode, the result and relevant setup explanation follow domain behavior; a pretty S-meter does not turn an invalid link into a contact.

### Layered expertise

- Beginner: show the controls relevant to the current problem, with contextual object-based help.
- Familiar operator: previously introduced controls remain available.
- Advanced/free-lab: all supported controls and quantitative diagnostic views readily accessible.
- Never silently configure a control for the player and record independent competence.
- Keep direct access to full equipment capabilities where existing progression allows, including training paths not used in the story.

### Electronics workbench view

A workbench is not a list of measurements and answers. It should visibly contain the device under investigation, its terminals/selected component, the virtual meter and relevant controls.

Represent the supported circuit/fixture faithfully. Let the player select the meter mode and attach virtual probes to explicit test points; if the existing model does not support arbitrary nodes, mark the supported test locations honestly. Provide accessible choose-point/select-mode alternatives to drag and drop. Use color, labels and shape, never color alone.

An actual action produces a displayed reading. A safe incorrect prediction can be investigated. Wrong unsafe configurations are blocked according to existing safety rules, explained in context, and recoverable; no dangerous real-world repair instruction. De-energized resistance/continuity and other required procedures follow the actual validated model.

Do not build a second circuit engine for pretty visuals. A visual schematic or component overlay is a view of the same model. Distinguish observed measurements, interpretation, intervention, verification and incomplete/deferred work. Preserve M3D changed variants and original outputs. A real repair at Quarry and free bench practice share instrument behavior; neither needs to become a multiple-choice study screen.

### Other equipment / interface candidates

| Existing interaction       | More immersive presentation                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| Ridge antenna/path problem | Approachable relay cabinet and antenna/control close-up; terrain view with truthful options   |
| Traffic copying            | Radio speaker and paper log; replay/clarification, condition-matched text gaps                |
| Bellweather receiver       | Reader, cartridge and panel close-up; actual interference response                            |
| Evidence comparison        | Two physical records side by side, source/date labels, notebook of qualified findings         |
| Toolkit RF tasks           | Dedicated bench instruments with authentic labels, supported controls and consistent readouts |

Do not implement all presentations as separate bespoke minigame engines. A common scene/close-up and instrument interaction contract should remove duplication.

## 5. Moment-to-moment game feel

Games provide coherent response to action. In Break Squelch, this does not mean gamifying a button with confetti. It means making every important action feel grounded.

| Action                    | Immediate response                                             | Meaningful consequence                                     |
| ------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| Switch on receiver        | Switch click, light/display, quiet room/radio transition       | Actual power state                                         |
| Tune                      | Dial detent, responsive frequency and receiver audio/indicator | Correct or incorrect reception according to model          |
| Complete connection test  | Probe selection and actual reading                             | New evidence about a hypothesis                            |
| Repair and verify         | Instrument result, tested tag once verified                    | Work order changes; not yet delivered                      |
| Arrive at settlement      | Short destination reveal, local weather/light and ambient tone | Enter actual location with available people and actions    |
| Hand over repaired device | Confirmed handoff, recipient interaction                       | Appropriate prop changes only on receipt                   |
| Hear ordinary check-in    | Valid receive response, voice/caption, understated reaction    | Log/schedule outcome; contact evidence only when warranted |

A short animation can make a transition legible, but never locks the player out of urgent controls or makes every repeat laborious. On later visits, reduce/skip transitions. Use visible pressed, focused, selected, pending and failed states. Reduce-motion settings remove nonessential movement. Player confidence comes from responsive equipment and clear outcomes, not points.

## 6. Settlements as places, not quest pages

Each settlement has one clear identity, recognizable spatial anchors and a specific sound. Most can use a central environment with a few interior/close-up views; a free-roam level is not needed for the alpha.

| Place       | Memorable spatial feature            | Actual interaction focus                  | Sound/light palette                     |
| ----------- | ------------------------------------ | ----------------------------------------- | --------------------------------------- |
| Northlight  | Desk radio, wall map, window         | Operate, prepare, experiment, talk, plan  | Wood room, subdued weather, equipment   |
| Larch Depot | Industrial shelving and salvage      | Inspect and recover supported items       | Hollow room, footsteps, wind at opening |
| Alder Ridge | Open terrain, relay structure        | Position/path, configure, test, inspect   | Open-air wind, cabinet/radio            |
| Millcross   | Stores/meeting board and ledger desk | Work agreements, receipt, returned object | Practical communal room, quiet work     |
| Riverbend   | Landing and contact board            | Route, handoff, fallback and watches      | Water, outdoor texture, occasional work |
| Bellweather | Archive shelves and comparison desk  | Receiver, evidence, public copies         | Quiet interior, paper, equipment        |
| Quarry      | Tagged drawers, bench, return shelf  | Repair, verify, teach, return             | Tools, occasional fan, conversation     |

Guide movement through a few meaningful objects. Add a small arrival transition with establishing art, environmental audio, location name if useful and a clear set of interactions. Do not force a new cinematic on repeated trips. Preserve current travel prerequisites, routes, schedules, valid knowledge and time.

### Art production approach

Audit existing asset coverage and rights. Reuse strong scene paintings; do not regenerate all illustrations just to unify the engine. Establish a style guide:

- Temperate Upper Midwest, eleven months after the Silence; grounded reuse and repair rather than universal ruins or generic wasteland.
- Consistent visual scale, perspective, materials, character presentation and season/time continuity.
- Hope expressed through functioning ordinary objects, not a glossy futuristic dashboard.
- Workbench/control artwork separated into appropriate layers; avoid painting interactive display text and knobs into an unchangeable texture.
- Key functional layers: base environment, foreground occlusion where useful, object state variants, day/night light treatment, optional character sprites/portraits, ambient effects, accessible hotspot geometry.
- Assets identified by stable IDs with origin/rights, intrinsic dimensions, required/optional status, crop and touch guidance, and explicit state predicates.

Prioritize Northlight and the radio first. Then extend the smallest reusable pattern to Ridge and another settlement. Repaint only when the existing composition obstructs the interaction. Weather and time-of-day can be lighting variants instead of entirely new images. Do not imply changing equipment/weather that the world state doesn't support.

## 7. Characters and cinematic staging

Converse with people where they live or work. A named portrait or layered character near their actual bench/desk plus a few expression variations can do more than a full generic animated NPC.

- Ev can occupy the chair or bench during actual scenes; after successful watch, she can stop hovering without retiring.
- Rowan's dialogue emerges at the desk where agreements or returned equipment matter.
- Nia is situated near Riverbend's operating/landing area.
- Imani stands near the archive desk, with original and copy visible.
- Tomas and Ben stand at different benches or shared work space; the moment Tomas lets Ben hold the meter reads visually.

Use original consistent character voice and art with rights to distribute. Add modest meaningful staging: eyeline, a glance at the meter, reaching and stopping, a pause before a response, an object being set down. If there is no animation asset, a still pose change, sound cue and timing can suffice. Do not imply fully animated real-time characters or invent unseen activity.

Dialogue appears as an anchored, legible conversation overlay or carefully composed subtitle, not a new chapter page. Speaker, location and channel are clear. Let player advance when ready, fast-forward seen lines, replay important transmissions and access captions. Keep essential choices semantic. Return focus to the appropriate gameplay control when dialogue ends.

Do not replace the grounded narrative with frequent cinematic interruptions. Save carefully staged moments for first voice, critical discovery, verified useful repair, Ben's change and Ev's epilogue. Make repeated operations fast.

## 8. The sound of a world coming back online

Audio is unusually important for a game about radio. The prior alpha plan already introduced voice and scene audio; identify the actual coverage and fill the gaps instead of duplicating the system.

Four primary layers:

1. **Voice:** clean authored source dialogue with stable character identity.
2. **Radio:** signal/noise/filtering/gating and intelligibility derived from modeled reception, simulated PTT and radio activity.
3. **Environment:** restrained room, wind, water, workshop and weather tones tied to scene context.
4. **Tactile cues:** useful switch/dial/interaction confirmations, not UI jingles.

Use a central mixer or the established equivalent. Independent volume controls for relevant layers, master mute, persistent audio preference, browser gesture to enable sound, pause when appropriate. Duck environmental sound beneath speech; keep static comfortable and avoid abrupt high levels. Provide sound-off equivalent captions, observable indicators and same modeled text gaps. A noisy signal heard via sound must not simultaneously expose a clean subtitle as the answer during an assessed copying activity. Outside challenge context, provide clear completed transcripts and accessibility recovery.

Critical audio and text follow domain events, not the fact a scene animation played. If the link is unusable, no live voice is heard; if a phrase is uncertain, both text and audio reflect the uncertainty. Do not treat illustrative processed speech as laboratory RF fidelity. Keep supporting voices recorded and bundled; no runtime voice-generation calls, no copyrighted music or unauthorized recordings. Music is optional and secondary to environmental attention.

The best returns on audio are the same four moments: the first voice, the first reliably copied message, the changed repair/character beat, and an ordinary voice in the epilogue. Preserve exact known dialogue where applicable. Do not repeat First Contact's emotional impact through exaggerated effects every time.

## 9. A living Basin without a new life simulator

Build on Alpha 3's time, shack and return loop, and Alpha 4's relationships. Do not invent a ticking real-time economy. The world should show credible changes at meaningful events.

### Core daily/session loop

Observe the station → choose a lead or operation → prepare → operate or visit → solve/coordinate/learn → record real results → see a consequence → decide whether to continue, rest or follow a new lead.

A satisfying session can be a single check-in, a bench experiment, one repair delivery or a visit. At a natural pause, show a real upcoming contact or unfinished request. Do not force a daily login, offline decay, fuel grind, random attacks or timed attendance. In-game time remains separate from knowledge-review timing. Avoid advancing simulated time simply because somebody takes longer to read or navigate an accessibility control.

### State-driven environmental storytelling

- Radio light and equipment on desk change with actual power/repair/installation.
- The map fills with actual established contacts and qualified paths.
- Work board shows accurate pending requests, confirmed receipt and next scheduled windows.
- Millcross receives a repaired fixture only after actual transfer.
- Quarry's return shelf changes with verification and custody; Ben's note appears only after meaningful work.
- Bellweather's notes preserve original provenance and unknowns.
- Ev's bench and role change according to actual watch/epilogue events, not completion of a checklist.

Limit first pass to a few high-value states per site. If a task is deferred or failed, show honest unresolved status. Do not create a second fictional truth in decorative art or audio.

### Player expression

Optional display name/handle and motivations, if already present, should emerge naturally in dialogue or personalization. Permit simple station arrangement/three or four meaningful keepsakes only if state supports this and the main flow is solid. Do not introduce character stats, cosmetic grind, base-building resource loops, romance system or sprawling faction reputation for Alpha 5.

## 10. Technology: choose presentation architecture from evidence

Previous plans proposed a bounded Phaser spike. Alpha 1–4 may already have resolved some or all of this question. Before picking a new engine, inspect the actual scene host, renderer and interaction architecture, assets, focus/input system, audio, code structure and deployment pipeline. Keep what works. The problem is not Vue as a programming tool; it is using an application-page interaction grammar as the primary game experience.

| Path                                                     | Best fit                                                             | Cost/risk                                                                  | Recommendation                                                          |
| -------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Existing Vue/DOM layered scene + CSS/Canvas where needed | Authored rooms, accessible hotspots, close-ups, animated state props | Requires intentional scene/input/lifecycle design                          | Default if already working and can support desired interaction          |
| Existing renderer or selective PixiJS use                | Sprite/layer-heavy 2D composition                                    | More rendering/lifecycle/input coordination; accessibility still needs DOM | Consider if measurable visual/layer rendering need                      |
| Existing Phaser or bounded Phaser scene host             | Scene lifecycle, camera/tween/input-heavy 2D scenes                  | Engine integration and potential state duplication if careless             | Keep if already adopted; evaluate only if a clear capability gap exists |
| Three.js or full 3D engine                               | Genuine spatial movement, arbitrary camera, 3D manipulation          | Art/model pipeline, interaction complexity, performance and scope          | Do not adopt as default merely to escape the web-page feeling           |

These are architecture-level options, not version-specific technical commitments. No reason to bring in two new engines. If an existing 2D scene technology was selected in Alpha 1, retain it unless a concrete limitation and measured prototype justify changing it. Three.js might make sense for actual spatial gameplay beyond Technician later; a beautifully conceived illustrated environment can be much more immersive than an unfinished free-roaming 3D one.

### Separation of responsibilities

```
Input: mouse / touch / keyboard / accessible action list
                 |
                 v
Scene host + instrument UI  -----> validated session command
       ^                                     |
       |                                     v
       |                  Existing authoritative game domain
       |                  (simulation, missions, clock, evidence,
       |                   learning, inventory, delivery, saves)
       |                                     |
       +-------- read-only projection / outcome events
                 |
                 +-- scene layers and transitions
                 +-- physical instrument feedback and captions
                 +-- sound mixer and scripted staging
                 +-- actual-world changes on revisit
```

The renderer owns transient camera, hover, animation and effect state. Existing domain owns facts: location, actual equipment, signal, measurements, evidence, watch, commitments, work orders, clock, progress. Scene actions go through valid domain commands. Read-only projections derive visual variants and accessible actions. Rendering cannot award evidence, proficiency, repair or delivery. Avoid synchronizing an independent copy of save state with an engine.

Retain Vue/semantic DOM for instrument controls where practical, dialogue, captions, inventory, journal, settings, pause, help and assistive routes. Canvas can compose environments, draw effects and support pointer hit testing, but essential controls/text must have equivalent native accessible UI and reliable focus. Use the same action handler. Respect zoom, keyboard-only operation, touch and reduced motion.

Scene definitions can describe stable identifiers, composition and close-up links, known hotspot actions, audio cues and visual state conditions. Use actual existing schema and conventions; avoid designing a parallel quest scripting DSL. Where current architecture has a clear defect, introduce the smallest reusable contract. No hidden real-world data or external service.

### Static web and performance

Continue GitHub Pages static client deployment, bundled original/authorized assets, local storage and offline operation according to existing policy. Avoid requiring WebGPU or a remote asset endpoint, LLM, TTS, telemetry, multiplayer backend or account.

- Load the current scene and required next/interactions promptly; defer nonessential visuals/audio and use explicit offline availability/prefetch where supported. Never promise offline assets not cached.
- Use compressed image/audio formats supported by target devices; sensible dimensions and reusable layers. Record per-scene and total asset sizes, first meaningful interaction/load time and cold/warm/offline behavior.
- Render only when needed, pause or quiet background effects appropriately; clean up input listeners and audio/scene resources on exit; test repeat visits, resize, hidden tab, background/resume.
- Proposed performance goals to calibrate from A4C: responsive controls with no perceptible blocking, stable desktop animation around 60 fps and a usable lower-power/mobile mode around 30 fps for animated scenes; never tie simulation pacing or correctness to frame rate. Prioritize playable stable interactions over visual effects. Measure on reference hardware and disclose what was not tested.
- Presentation changes should not unnecessarily change persistence. Preserve current-format saves if practical; user permits prerelease breaks. If schema must change, explicitly reject/retain incompatible old progress until an intentional recovery action. Maintain export/import and current-format round trips. Freeze and validate public save contract in release readiness.

## 11. Alpha 5 proposed delivery slices

The completed A4C build is the baseline. These are quality targets, not an assumption that none of the underlying systems exist.

### Alpha 5A — A Place to Call Home (interaction and scene foundation)

Goal: prove Northlight is an inhabitable game space, not a dashboard with wallpaper.

- Record baseline video/screenshots and a scripted actual playthrough.
- Audit previous scene/engine work; prototype/choose smallest needed scene interaction refinement.
- Northlight room → radio focus → operate → back to room → map/known route → Ridge/another established type of scene → return.
- Unified action grammar, navigation, HUD, scene/close-up state, touch/keyboard equivalents, room audio.
- Show at least one actual earned visual change. Do not redo all settlements until the pattern is playable.

Acceptance: fresh player can find radio, investigate workbench, plan or choose a known trip, return, and understand where they are without relying on a feature menu or being coached. Domain results remain equivalent. Compare baseline and prototype on identical tasks and devices; choose renderer based on observed improvement, not novelty.

### Alpha 5B — Sound and Signal (tactile operation)

Goal: radio and practical electronics feel like equipment.

- Tactile radio panel, instrument focus, responsive modeled indicators and accessible direct entry.
- Bring current audio/gap behavior, messages, correct failure cues and PTT handling into the operating view.
- One fully playable workbench/meter case with supported virtual probe actions, followed by actual changed case where feasible.
- Consistent progressive disclosure and full/advanced access; preserve exact objective mapping.
- Polish First Contact, early Ridge/Regional Network and one Quarry repair.

Acceptance: player learns why tuning, squelch or path conditions matter through meaningful equipment response; can make and recover from safe mistakes; can complete both anchor puzzles without a generic lesson screen. Sound-off and keyboard paths have equivalent facts/results. No fake readings or new physics engine.

### Alpha 5C — Lives Across the Basin (environment and people)

Goal: settlements feel distinct, recognizable, responsive and inhabited.

- Apply reusable scene composition and close-up interactions to existing settlement encounters; prioritize biggest experiential gaps.
- Arrival treatments, ambient palettes, character staging, actual world-state prop/board variants.
- Finish relevant voice/audio coverage and short recurring visit transitions; preserve existing quests and timing.
- Polish Bellweather investigation, physical evidence views, Millcross/Riverbend follow-through, Tomas/Ben and Ev epilogue using appropriate quiet moments.
- One or two genuinely useful persistent cues inviting continuation beyond a completed request, using actual schedules/work; no new major narrative.

Acceptance: visits are spatially distinct; another player can name at least several people/places and recall an actual consequence. Pending vs delivered/verified vs untested never conflated. Return to Northlight after a real task shows only earned effects. No expansion of General or canon changes.

### Alpha 5D — A Cohesive Campaign (integration and formative playtesting)

Goal: one coherent Technician experience from First Contact to the Basin Is Listening.

- Remove residual dashboard-first navigation and inconsistent transitions, focus, spacing and feedback.
- Audit entire flow, optional visits, non-audio equivalents, existing assessments, current saves, static/offline assets, performance and responsive layout.
- Playtest and fix observed issues with non-license-motivated players and prospective operators. Compare to A4C baseline, with no developer coaching.
- Prepare reusable design/asset/scene documentation for future chapters.
- Retain defects and known limits honestly. No public release solely because visual work is done.

After A5, reserve Alpha 6 for release readiness: subject-matter validation, rule/safety and technical models, curriculum evidence and terminology, additional independent accessibility/browser/device tests, save/version policy, deployment and public alpha feedback. Some reviews can run in parallel; blocking accuracy or accessibility defects cannot be deferred just because the work is called polish.

## 12. Experience evaluation: evidence beyond tests passing

Use real playthroughs, not just screenshots or unit tests. Compare the same core tasks in A4C and A5A/B; note tester experience, device/browser and scene conditions. A small formative study provides signals, not a representative engagement statistic.

Proposed participants: 5–8 people with no interest in the license, a few prospective learners, and experienced operators for authenticity. Keep any participant notes voluntary and local; no forced analytics.

Observe:

- First 60 seconds of the game: do they know where they are and what they can interact with?
- Can they start/resume and find the radio without instructions?
- Do they recognize the controls and understand the immediate response?
- Does clicking help lead to useful guidance rather than reveal a solution?
- Can they explain why the signal or circuit behaved differently, not just repeat the answer?
- Do they remember Rowan, Ev, Nia, or another person and what happened?
- Can they identify at least one tangible change in the world?
- Do they freely choose to tune, experiment, revisit or take another job after the required step?
- At a natural stopping point, do they choose to continue or voluntarily return another time?
- Can sound-off, touch and keyboard users complete the same interactions with equivalent information?
- Does an operator identify a misleading technical metaphor/control/action or an invalid simulated result?

Collect reasons for stopping as seriously as reasons for continuing. Do not confuse tutorial completion, time-on-page, click count or stated desire with voluntary return. No promised retention/pass rates based on anecdotal play.

### Experience gates

- Entire essential flow from First Contact to epilogue is achievable through a coherent in-world interaction pattern; accessible direct action routes remain.
- Anchoring objects and controls are visually recognizable and consistent enough to transfer from one location to another.
- Radio and at least one core electronics challenge provide tactile manipulation and correct meaningful feedback.
- Every included settlement has a distinct location identity, appropriate context and actual consequence/availability feedback.
- Critical sounds and cues are captioned/represented without sound, focus preserved, no required wait/cinematic/pixel hunt.
- Main-line path and optional/recovery paths remain complete, original first outcomes immutable, no loss of existing mapped objectives.
- No unearned narrative events, fake reception or incorrect equipment feedback.
- Baseline and improved playtest recordings show specific observed differences, known issues and prioritized fixes.

## 13. Scope exclusions

No full open-world conversion, combat, real-time survival meters, procedural settlements, new exploration campaign, new General/HF chapters, new major history evidence, faction simulation, multiplayer, voice AI, runtime external dependency, photorealistic real-time 3D remake, mandatory timed events or arbitrary leveling.

Alpha 5 is not an excuse to build a game engine. It is when we make the game we already have feel like a game. The next implementation handoff should be Alpha 5A after reviewing the completed 4C PR and a real playthrough, not all four slices at once.
