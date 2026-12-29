# Break-Squelch

**The world went silent. Find out why.**

Game design document (GDD) · v0.1 · 2026-12-28  
Status: Proposed design; pre-production  
Target platform: Desktop and tablet web browsers; installable PWA where supported  
Genre: Single-player post-catastrophe exploration, engineering sandbox, radio simulation, mystery RPG  
Curriculum: US FCC Technician (Element 2) and General (Element 3); Amateur Extra reserved for expansion

---

## 1. Executive summary

Break-Squelch is a game about becoming a radio operator, rather than a gamified ham radio exam.

An unexplained catastrophe has disrupted civilization's communications infrastructure. With help from an experienced operator, a survivor establishes a makeshift station, salvages equipment, conducts experiments, explores the spectrum, and reconnects scattered communities. The voices recovered from the airwaves carry pieces of a much larger story. Learning how radio works is both the route to rebuilding communications and the key to investigating what happened.

The campaign begins with the fundamentals of electrical theory, VHF/UHF operations, antennas, safety, and operating practice. It gradually extends into HF propagation, long-distance communication, more sophisticated electronics, digital modes, and station design. The game targets the complete knowledge scope of US Technician and General licensing, while keeping exam rehearsal optional and separate from the story.

All core gameplay is local. A static web host delivers application files, content packs, and assets; it does not execute game logic or store players' saves. The simulation, world state, narrative, learning engine, and assessment system run in the browser.

### Product promise

A player who has no interest in a license exam should still want to play. A player who wants a license should be able to develop conceptual and practical understanding through play, see their curriculum coverage, and use an optional practice examination when ready. A licensed operator should find experimentation, operating challenges, and the world engaging even without needing the lessons.

### Success criteria

- The first session results in a meaningful communication achievement, not a quiz.
- The environment reacts consistently to engineering decisions.
- Learners can transfer familiar principles to unfamiliar scenarios and equipment.
- Every required objective in the supported Technician and General syllabus has an authored learning opportunity, an independently assessed task, and an accessible reference explanation.
- Completing the story is not falsely equated with exam readiness or real-world operating competence.
- A downloaded campaign works offline and saves survive ordinary reloads and updates; portable backups cover device loss and browser data removal.
- The main campaign needs no accounts, paid APIs, runtime AI service, multiplayer server, or traditional backend.

### Non-goals

- Combat-focused survival, hunger/thirst micromanagement, loot rarity grinding, or a multiplayer economy.
- Photorealistic open-world rendering, a complete general-purpose SPICE or electromagnetic field solver, or exact global propagation forecasting.
- Awarding real licenses, guaranteeing exam success, or controlling real transmitters.
- Covering the full Amateur Extra syllabus in the base campaign.

## 2. Design pillars and player experience

| Pillar                                | Design implications                                                                                                                                 |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Knowledge is power                    | A better understanding of radio expands reachable places, reduces wasted resources, and solves problems. Skill points cannot replace understanding. |
| The airwaves are an open world        | Tuning, scanning, listening, interpreting, and logging signals are exploration activities with real consequences.                                   |
| Rebuild rather than destroy           | The dominant rewards are restored infrastructure, trusted contacts, and recovered knowledge.                                                        |
| Experimentation is safe and rewarding | A virtual bench allows unrestricted mistakes and repeatable tests; campaign equipment has meaningful but recoverable constraints.                   |
| Authenticity with accessibility       | Real concepts and recognizable controls, introduced gradually. Simplifications are labeled in the technical reference.                              |
| Learning is a consequence of play     | Missions require application, not merely recall of memorized multiple-choice answers. Explicit study is available but optional.                     |
| Local-first by design                 | No account, server dependence, cloud inference, or forced connectivity.                                                                             |

Audience: newcomers, prospective US licensees, hobbyists, electronics enthusiasts, and experienced operators who like technical games. Support a novice-friendly default, an advanced interface setting, and optional assistive overlays available at any level. Players with prior knowledge can demonstrate skills early; equipment availability and story events remain separate constraints.

Tone: contemplative, mysterious, humane, occasionally tense; rebuilding offers hope. Avoid constant combat and doom. Target sessions of 10–30 minutes, but permit lengthy experiments. Suspend and resume at any point. Real-world absence does not destroy equipment or penalize reputation.

## 3. Setting, narrative, and characters

### The world after the Silence

The exact cause of the catastrophe is intentionally undecided during pre-production. The working name for the event is the Silence. Infrastructure failed unevenly: some isolated stations, batteries, automatic transmitters, and communities survived. The player starts in a fictional region with valleys, wooded ridges, settlements, roadways, and obsolete infrastructure. Later chapters expand the radio network without requiring a continent-sized traversable map.

The game has two overlapping spaces:

- Physical world: locations, terrain, salvage, transport, terrain-based signal obstructions, infrastructure, and field deployment.
- Radio world: frequency space, time, signals, protocol, contacts, coverage, and links that extend beyond the physical map.

### Mentor

The mentor is an experienced amateur operator/technician. A physical presence at the starter shack is recommended because the mentor can demonstrate controls before reliable wireless communication exists. Their identity, name, and backstory remain open.

They are not the omniscient narrator. Their explanations may be incomplete, but incorrect hypotheses are clearly distinguished from verified facts. Their involvement progresses from demonstration, to guided practice, to collaboration, to a partnership in which the player makes independent discoveries. They assign core field expeditions, contextual learning tasks, and investigation leads. Guidance remains callable after the tutorial.

### Mystery structure

Use an authored mystery backbone (events, chronology, causal hypotheses, witnesses, and key evidence) with flexible discovery order. Radio mechanics reveal clues; clues do not simply unlock because the player accumulated experience.

Evidence records contain what was observed, its source, receiver configuration, simulated date/time, transcription, reliability, and links to related evidence. Multiple witnesses may corroborate or contradict a claim. Avoid relying on a single rare event or a single permanently missable transmission for a plot-critical clue. Repeat windows, archival copies, alternate contacts, and mentor prompts supply recovery routes.

Potential fictional signal sources include automatic beacons, archived broadcasts, station identifications, scientific instruments, and voice/data messages. Distinguish reception of non-amateur signals and fictional story transmissions from lawful amateur transmitting practice. Do not teach encryption or concealment as a normal amateur-radio puzzle solution; any fictional non-amateur signal is labeled as such.

Ending: the player reconstructs a defensible explanation of the Silence and establishes a sustainable network of communities. The campaign concludes narratively, but the simulator, sandbox, and recurring operating activities continue. Decide the actual catastrophe and final causal chain before writing final story content, not during the prototype.

## 4. Core gameplay loop and gameplay modes

**Listen → identify an opportunity → diagnose → experiment → prepare → deploy → communicate → record evidence → expand capabilities → discover further signals.**

Three interlocking time scales:

| Scale    | Activity                                                                                | Reward                                             |
| -------- | --------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Moments  | Tune, connect, measure, adjust, listen, troubleshoot                                    | Signal clarity, useful measurement, clear feedback |
| Session  | Complete a contact, lab project, repair, or expedition                                  | Clue, component, trusted contact, capability       |
| Campaign | Restore infrastructure, develop technical competence, expand coverage, assemble mystery | Access to distant survivors and deeper systems     |

### 4.1 Station management

The persistent shack is the player's base. A station is an assembly of components, not a single stat card. Players connect receiver/transceiver, power supply, battery, feed line, antenna, filters, tuners, external computer/digital interface, microphone, instruments, and protection/isolation devices.

- **Equipment model:** rated voltage/current, supported bands/modes, sensitivity, selectivity, output power, connector types, condition and faults, configuration, calibration status.
- **Station resources:** physical materials, working components, storage and portable carrying capacity, power generation and energy availability.
- **Real tradeoffs:** power consumption, noise, compatibility, antenna matching, feed-line loss, portability, and installation location.
- **Failure:** an absent supply, blown virtual fuse, damaged connector, wrong mode, or overloaded receiver yields diagnostic symptoms. Repairs are possible. Avoid random unrecoverable destruction.
- **Progression:** tools and infrastructure improve what a player can do physically. Knowledge improves how well they use those tools.
- **Automation:** saved channels, scans, schedules, logged messages and receiver observation become available through discovered equipment and competence.

### 4.2 Radio operating and signal exploration

A generic, original transceiver interface exposes real concepts, not an imitation of a specific manufacturer's interface. Beginner overlays point to the relevant controls; advanced mode presents the same underlying controls with fewer prompts.

| Action                                             | Simulation response                                                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Tune/scan                                          | Signals enter/leave the tuned passband. Audio, waterfall, meter and notes react.               |
| Select band/mode/filter                            | Changes demodulation and intelligibility; bandwidth and interference tradeoffs emerge.         |
| Set gain, squelch, AGC/RIT                         | Appropriate changes affect receiver behavior, not merely a generic signal bonus.               |
| Configure repeater output/input offset/access tone | Correct configuration plus an adequate link makes access possible.                             |
| Adjust power                                       | Changes transmit link margin and battery consumption, subject to hardware and simulated rules. |
| Listen, identify, call, respond, log               | Contacts are evaluated on signal conditions and protocol, not keyword guessing.                |
| Compare observations                               | Direction, time, frequency, and other measurements support investigation.                      |

Support virtual PTT, configurable voice-message actions, phonetic alphabet practice, signal reports, Q-signals, CQ, nets, calling and reply procedures, frequency selection, and contact logging. A dialogue builder or structured free-text option provides accessibility; players need not own a microphone or speak aloud. Optional local microphone input can be considered later, not required. Original recorded voices and prerecorded signal clips are the baseline for intelligible dialogue; locally generated noise and appropriate non-musical signals model radio effects. Every critical spoken message has a transcript and a visual indicator. Transcripts should not bypass a challenge about reception: disclose which words are legible under the modeled conditions and let accessibility settings reveal equivalent information.

NPC operators have locations, schedules, capabilities, known channels, constraints, and topics. A deterministic dialogue/state-machine engine decides which topics and responses are available. Good communication matters more than memorizing an exact phrase. Core conversations are authored and paraphrase-tolerant via intent options; no hosted LLM is necessary.

### 4.3 Interactive electronics laboratory

Two modes share identical underlying models:

- **Campaign workshop:** work with found equipment and components; build assemblies that can be deployed into the campaign. Damage and consumption are bounded and recoverable.
- **Free experiment bench:** unlimited virtual parts and instruments, reset, pause, variable controls, and comparison; no inventory consumption or narrative gating. Projects can be saved as recipes but only deployed when campaign resources and safety constraints allow.

Core tools: schematic editor or connected breadboard, multimeter, voltage/current probes, oscilloscope, RF power/SWR meter, dummy load, frequency counter, signal generator, spectrum display, and antenna analyzer. Some instruments appear later in the campaign, but the free bench can supply them with guidance.

A lab task uses the prediction–experiment–explanation cycle. Example: predict how changes in supply voltage and load resistance affect current; wire a virtual circuit; compare measured values; explain the result; later troubleshoot an unfamiliar power fault. Provide worked examples, reset, step-by-step help, and multiple equivalent experiments. Avoid rewarding indiscriminate clicking as mastery.

### 4.4 Antenna and propagation lab

Visualize frequency/wavelength, antenna electrical length, impedance, polarization, estimated radiation pattern, directional gain, matching, feed-line loss, terrain cross section, and link margin. Players compare antenna types, orientations, elevations, frequencies and transmission power while controlling other variables. For HF, compare estimated propagation windows, paths, takeoff-angle behavior, and environmental conditions.

A successful contact requires a viable link, compatible equipment and modulation, correct operating configuration, usable power, and a counterpart able to respond. Do not make distance a universal circle or antenna tuning a magical range boost. A low SWR does not prove efficiency, and gain directs energy rather than creating it. Distinguish illustrative and physically modeled values.

### 4.5 Field expeditions

Use a node-based regional map or compact top-down/isometric scenes instead of an expensive continuous open world. Each expedition has a briefing, preparation phase, travel/arrival, a few meaningful interactions, and a return/debrief. The mentor proposes essential locations; optional leads appear through contacts or signal discovery.

Preparation: choose a suitable radio, batteries, antenna, test instruments, notes, and spare components. Consider terrain, communications plan, and expected tasks. In the field, assess equipment, troubleshoot, configure portable stations, record evidence, and return salvage. Trips can be aborted and failed objectives can be retried.

Salvage sources have plausible part distributions, deterministic key progression items, and optional variation. The player can choose between repairing, salvaging, trading favors, and borrowing equipment from a community. Essential tools are never hidden behind random drops or mandatory repetitive expeditions.

Expedition examples: abandoned electronics workshop (components and meters), municipal communications shelter (logs and receiver equipment), hilltop repeater site (coverage restoration), remote farmhouse (portable power), observatory (beacons and ionospheric records). Use simulated low-risk equipment interactions; high-voltage, damaged batteries, energized equipment, and tower work are depicted as hazards requiring safe procedures or avoidance, not real-world DIY instructions.

### 4.6 Investigation and relationships

The radio log records contact time, band/mode, callsign or fictional identifier, location/grid where known, signal report, and notes. A clue journal distinguishes firsthand observations from witness statements, inference, and verified facts. The player can connect events and hypotheses; the game evaluates supported relationships, not a particular prose wording.

Restoring network access builds trust and unlocks collaboration. Communities share materials or information in exchange for engineering help, not real-world compensated amateur transmissions. Fictional survivor economies are clearly distinct from actual FCC rules.

### 4.7 Recurring activities

Operator nets, friendly contests, direction-finding hunts, portable deployments, unusual propagation windows, digital-message challenges, and maintenance contracts reuse the shared simulation. Recurring activities reinforce previously learned concepts without mandatory daily streaks. Time-sensitive events occur in simulated game time and include repeat opportunities.

## 5. Progression, campaign, and scope of licensing

### Progression dimensions

1. **Narrative:** verified leads and restored connections unlock chapters.
2. **Physical capability:** salvage, repair, installation, and portable equipment make new tasks possible.
3. **Operational competence:** demonstrated tasks enable mentor autonomy and more complex missions.
4. **Concept mastery:** distinct evidence-based learning state, plus targeted reinforcement.
5. **Trust:** voluntary cooperation and good operating conduct create new options.

None is reducible to an XP counter. Skill mastery does not make a virtual receiver more sensitive; a narrower filter or better equipment can. Avoid irreversible dead ends. If a player struggles, present optional support and alternate paths; don't permanently withhold essential learning objectives.

### Proposed eight-chapter campaign

Technician competencies dominate Chapters 1–4. General material is foreshadowed rather than entirely withheld. Chapters 5–8 introduce and reinforce the General syllabus and revisit Technician concepts. The split is educational, not a strict partition of bands: Technician privileges include limited HF operation, and all actual class privileges are taught by the current regulatory content pack.

| Ch. | Title / story objective                                            | Mechanics and equipment                                                                                                          | Curriculum emphasis                                                | Independent capstone                                                                    |
| --- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| 1   | **The Silence** — Hear the first surviving voice                   | Starter receiver, DC circuits, battery, meters, schematic, listening, basic wave concepts, safety                                | T0A, T3B, T5A–D, T6A/C, T7D, T4A; preview T1/T2                    | Diagnose and power a receiver; tune and identify a signal                               |
| 2   | **Voices in the Static** — Establish local contact                 | VHF/UHF FM transceiver, simplex, phonetics, identification, squelch, antenna construction                                        | T1A–F, T2A/B, T3A, T4B, T7A, T8A, T9A/B                            | Make a compliant simulated contact and construct a working station                      |
| 3   | **Beyond the Ridge** — Restore a regional repeater                 | Link/terrain analysis, repeaters, portable sets, net procedures, direction finding, SWR, feed-line faults                        | T2A–C, T3A/C, T7B/C, T8C/D, T9A/B, T0B/C; G4E/G9A preview          | Recover a connection despite obstruction and a faulty component                         |
| 4   | **Echoes of Yesterday** — Recover a surviving archive              | Digital modes, satellite/pass exercise, broader circuit repairs, interference and receiver basics, limited HF introduction       | Remaining T6B/D, T7A–D, T8B–D, all other T groups reinforced       | Multi-system Technician capstone: operating, troubleshooting, safety, and investigation |
| 5   | **Across the Divide** — Reach another region                       | HF transceiver, SSB/CW operation, band plans, ionosphere, solar data, basic HF antennas                                          | G1A/C, G2A–D, G3A–C, G4A/E, G8A, G9B; Technician reinforcement     | Plan a legal HF contact under a changing propagation window                             |
| 6   | **The Broken Network** — Stabilize an extended network             | Reactance and resonance, impedance matching, power supplies, ferrites, measurement, RFI, filters                                 | G4B–D, G5A–C, G6A/B, G7A/C, G9A, G0A/B                             | Repair and characterize an HF station and identify interference                         |
| 7   | **Signals in the Dark** — Locate and interpret a difficult signal  | Directional/specialized antennas, low-SNR modes, digital networks, signal processing, nonlinear effects, regulatory coordination | G1B/D/E, G2C–E, G7B/C, G8A–C, G9C/D; G3 and G5 reinforcement       | Select an effective mode, antenna and station setup for an unfamiliar task              |
| 8   | **Reconstruction** — Assemble the truth and sustain communications | Network planning, alternative power, maintenance, nets, distant operations, evidence synthesis                                   | All G0–G9; unresolved Technician and General objectives reinforced | Design, operate and diagnose a multi-station network independently                      |

At the end of Chapter 4, offer a **Technician checkpoint**, a practical review and optional authentic-format practice exam. At the end of Chapter 8, offer a **General checkpoint**, plus targeted review and the final operating project. These are recommendations, not required exam gates for narrative progression. Players can revisit any lab or practice mission at any time. Specific gaps should be surfaced even if the player completes the narrative.

First four chapters must be usable as a satisfying standalone arc. Extra-level advanced RF math, comprehensive digital design and other Element 4-exclusive topics are not release gates. Future content can extend the concept graph without changing existing save identities.

## 6. Educational design and adaptive learning

### Learning principles

Base the design on evidence for active retrieval with feedback, spaced practice, varied application, and gradually scaffolded problem solving [R1–R3]. The game-specific effectiveness of these implementations must be measured rather than presumed.

| Principle                          | Mechanic                                                                                   | Observable evidence                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Retrieval practice                 | Ask players to configure, calculate, predict, or explain from memory before showing a hint | Correct first attempt without answer disclosure  |
| Spacing                            | Offer related operating tasks on later real-world sessions                                 | Successful delayed application                   |
| Interleaving                       | Mix power, propagation, equipment, procedure, and rules in one mission                     | Select the relevant principle unprompted         |
| Worked examples and fading support | Mentor models a solution; next mission supplies partial steps; later missions remove hints | Decreasing assistance                            |
| Self-explanation                   | Compare hypotheses, select causal chains, explain a measurement                            | Correct causal relation, not just correct result |
| Immediate corrective feedback      | Instruments and NPCs show real effects; debrief explains errors                            | Player revises a misconception                   |
| Transfer                           | New hardware, new numbers, different surroundings, and failure symptoms                    | Correct solution to a novel instance             |
| Reflection                         | Log measured results, predictions and observations                                         | Evidence-supported conclusions                   |

### Concept graph and curriculum

Use stable internal concept IDs, separate from question pool codes. A graph supports prerequisite suggestions and cross-links, not a rigid course tree. Example:

`electrical.voltage-current-resistance` → `electrical.dc-power` → `station.energy-budget`  
`waves.frequency-wavelength` → `antenna.resonant-length` → `antenna.impedance-matching`  
`operating.simplex` + `propagation.line-of-sight` → `operating.repeater-access`

Each objective defines prerequisite IDs, explanation/reference, misconceptions, at least one guided activity, an independent task, delayed/transfer variants, scoring rubric, evidence source, and source-review status. Objectives are more granular than exam subelements and may map to multiple question groups.

### Mastery model

Per concept maintain: exposure count; best demonstrated level; timestamped evidence; assistance used; scenario/variant identity; correctness; misconception tags; observed confidence (optional self-report); retention due date. Evidence transitions, not time alone, determine progress.

Suggested initial levels: **unseen → introduced → guided application → independent application → delayed transfer**. Track recency separately; an old demonstration is still a demonstration but is due for reinforcement. To classify delayed transfer, require successful independent application in a materially different variant after spacing (initial design: at least two independent successes and a later-session novel task; validate with data).

An evidence record has an ID and schema version, concept ID(s), scenario ID and seed, game timestamp plus local real timestamp, assessment criterion actually met, outcome, support level, rules/content version, and relevant measurements. Repetition of the same scenario with revealed answers is not independent evidence. Correct action by chance or by unrestricted adjustment gives exploratory evidence but not full mastery unless the player demonstrates diagnosis or prediction in a changed case.

### Scheduler

Start with a transparent rule-based scheduler, not a complex ML model or hosted AI:

- New independent success suggests reinforcement after roughly 1, 3, 7, 14, then 30 days, adapting intervals when retrieval fails or heavy hints are needed. These are tunable prototype heuristics, not validated optimal intervals.
- Use real elapsed time for retention and simulated world time for narrative events. If a system clock jumps or the game is offline for a long time, do not penalize the player; show an ordinary review opportunity.
- Rank eligible tasks by overdue concepts, prerequisite relevance, variety, narrative availability and player interest.
- Favor a small review budget per session. Offer alternate available tasks, postpone reviews, and avoid forced interruptions.
- Prefer different problem contexts over repeated wording. Generate constrained cases from authored parameter templates; reject invalid/unreachable cases.
- No punishment for missing a day. Hints and reference access are always available; record assistance so assessment remains honest.

A future model (e.g., FSRS-like scheduling) is optional after observing actual learning outcomes; do not apply flashcard algorithms uncritically to multi-skill game tasks.

### Assessments and reference

- **Field manual:** contextual, searchable, original explanations, diagrams, units, formulas, examples, misconceptions, regulatory citations, and simulation limitations. Accessible in and out of the campaign.
- **Practical competence:** evaluate operating and engineering rubrics; distinguish application with assistance from independent transfer.
- **Curriculum coverage:** show introduced, practiced, independent, due for reinforcement, and uncovered objectives, by licensing class. Do not equate story progress with coverage.
- **Practice exams:** optional official-pool rehearsal, stratified by group (one item per group), current as-of-date pool/errata, configurable exam date, 35 questions and 26 correct passing threshold for each of Technician and General [R4]. No answer feedback mid-test in exam mode; give explanations and remediation afterward.
- **Exam readiness:** provisional recommendation based on broad coverage, no critical safety/regulatory gaps, several independent practice exams, and delayed novel tasks. Suggested internal buffer: 85% or higher across recent unseen or low-exposure practice exams; validate, label as heuristic, never guarantee passing. Present raw scores and uncertainty separately from competence.
- Exams are formative or rehearsal tools, never rewards, mandatory currency gates, nor real licensing credentials.

### Example mission specification: Beyond the Ridge

**Brief:** A settlement cannot reliably reach a checkpoint. The mentor reports a repeater may be available.

**Goals:** establish an intelligible simulated contact, identify a cause of failed direct communication, configure the repeater and verify the solution, log the correct contact, and explain which change mattered.

**Systems:** terrain path, equipment, battery, realistic offset/tone settings, NPC operating protocol, observation log.

**Learning objective mapping:** T2A/B, T3A/C, T4B, T7C, T9A/B, T0B. Independent variants later use different terrain, channels, feed-line problems or a failed repeater. A direct high-ground solution, suitable relay, or functioning repeater may all be valid if they meet the objective. Do not hard-code one correct equipment choice. If the task assesses repeater operation, ensure a separate demonstrable repeater scenario exists even when an alternate link solves the story.

**Scoring:** observed successful link plus appropriate configuration and procedure; distinguish first-attempt independent reasoning from assisted success. Explanation can be selected from evidence-linked options or be a player's unscored free-text note.

**Failure recovery:** show link observations, offer hints, allow alternate configuration, retry without loss of essential inventory; after the debrief schedule reinforcement.

## 7. Licensing coverage specification

### Curriculum versioning and source of truth

US scope only for the base game. The official NCVEC syllabi and errata define exam coverage; applicable FCC Part 97 rules define actual US operation [R4–R8]. Do not treat question wording as the authoritative source of regulatory advice when rules change.

- Technician 2026–2030: in force July 1, 2026–June 30, 2030; use the February 19, 2026 errata revision.
- General 2023–2027: in force through June 30, 2027; use the February 4, 2026 sixth errata and verify any later corrections.
- General 2027–2031: announced December 24, 2026, effective July 1, 2027–June 30, 2031. Plan to support this version from launch if launch is on or after the transition. The official new-pool link was identified, but its detailed syllabus was not retrievable during preparation of this document; the General mapping below is based on the verified current syllabus. The new pool must be imported, reviewed, and diffed before asserting 2027–2031 coverage. [R7–R8]

Maintain separate versioned manifests for each pool; mappings from pool/group/item IDs to stable concepts; effective date ranges, source URLs, source checksums, reviewed errata and timestamps. Keep game physics independent of changing rules. A player preparing for an exam selects actual exam date/class, not the world's fictional date. Archive older versions where useful and flag outdated references. Public-domain question pools can be included with provenance; independently author explanations and gameplay rather than copying commercial study guides.

### Technician coverage matrix

All 35 current syllabus groups are included below. The matrix is a design-time traceability plan, not evidence that the corresponding content/software has been implemented or medically/safety/legally validated. Each group must be decomposed to objective-level records during content development. _C_ refers to chapter.

| Group | Required knowledge area (paraphrased)                                                                              | Primary chapter / activity                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| T1A   | Amateur service purposes, FCC jurisdiction/terms, licensing, interference, coordination, beacons, RACES            | C2 charter and operator induction; C3 coordination reference |
| T1B   | Allocations, emissions, sharing, band edges, power, space-station privileges                                       | C2 interactive band/mode selector; C4 space exercise         |
| T1C   | License classes and callsigns, grants/renewal/contact details, jurisdiction and international operation            | C2 operator record scenario and real-world licensing manual  |
| T1D   | Permissible/prohibited traffic and equipment sale                                                                  | C2 scenario-based message handling                           |
| T1E   | Control operator responsibilities, privileges and local/remote/automatic control                                   | C2 shared station role; C3 repeater roles                    |
| T1F   | Identification, repeaters, club station, third-party traffic and inspection                                        | C2 contact and log; C3 net scenarios                         |
| T2A   | Calling, frequency selection, test transmissions, offsets and band plans                                           | C2 first contact; C3 repeater                                |
| T2B   | Simplex/FM/repeaters, reverse split, tones, DTMF, DMR, Q-signals and troubleshooting                               | C3 configuration and fallback                                |
| T2C   | Public service, emergencies, ARES/RACES, nets, traffic and phonetics                                               | C3 coordinated message relay; real-world rules reference     |
| T3A   | Fading, multipath, polarization, absorption and orientation                                                        | C2/C3 compare links                                          |
| T3B   | EM waves, wavelength/frequency, spectrum and units                                                                 | C1 interactive wave bench                                    |
| T3C   | Radio horizon, line of sight, sporadic E, meteor/auroral scatter, ducting and ionospheric skip                     | C3 terrain/propagation lab; C4 event scenarios               |
| T4A   | Connections, power and RF meters, microphone, PC/digital interfaces, mobile setup and RF grounding                 | C1/C2 assembly; C3 portable setup                            |
| T4B   | Tuning, filters, squelch, AGC, memories, noise blanker, gain, RIT, bandwidth, scanning and DMR configuration       | C2 receiver controls; C4 advanced mode                       |
| T5A   | Voltage/current, units, conductors/insulators, DC/AC                                                               | C1 supply lab                                                |
| T5B   | Unit conversion and decibels                                                                                       | C1/C3 measurement and loss challenges                        |
| T5C   | Capacitance, inductance, impedance, RF units and power                                                             | C1 component bench; C4 resonance                             |
| T5D   | Ohm's law and series/parallel relationships                                                                        | C1 fault diagnosis and variable exercises                    |
| T6A   | Resistors, capacitors, inductors, switches, fuse, batteries                                                        | C1 salvage/bench                                             |
| T6B   | Semiconductors, diodes, transistors, gain                                                                          | C4 component identification and amplifier demo               |
| T6C   | Schematics and standard symbols                                                                                    | C1 wiring/diagram matching                                   |
| T6D   | Rectifier, transformer, relay, regulator, IC, meters, resonance/shielding                                          | C4 equipment repair lab                                      |
| T7A   | Receiver/transmitter stages, mixers/oscillators, VFO/PTT, sensitivity/selectivity, amplification/modulation        | C2 controls; C4 radio block diagram                          |
| T7B   | Overload, overdrive, RFI, distortion and feedback                                                                  | C3/C4 troubleshooting                                        |
| T7C   | SWR, feed-line failure and characteristics, dummy load                                                             | C3 antenna analyzer and test scenario                        |
| T7D   | Meter functions and safe virtual soldering/measurement                                                             | C1/C4 component repair                                       |
| T8A   | FM, SSB, CW, TV bandwidth, sideband and mode choice                                                                | C2/C4 mode bench                                             |
| T8B   | Satellites, tracking, orbits, Doppler, uplink/downlink, power, telemetry, spin fading, procedures                  | C4 pass simulation and beacon exercise                       |
| T8C   | Direction finding, contests, internet links, grid locators                                                         | C3 hunt; C4 restored/historical linked station sandbox       |
| T8D   | Non-voice formats (including image/CW), packet, PSK, APRS, error handling, networking, DMR, WSJT and mesh concepts | C4 digital signal lab and reference                          |
| T9A   | Antenna pattern/type/gain, loading, polarization, length/frequency                                                 | C2/C3 antenna design                                         |
| T9B   | Feed line/connector choice, attenuation, SWR/tuners, weather protection                                            | C3 diagnostics and field installation                        |
| T0A   | Electrical and battery hazards, protection, grounding, lightning, code awareness                                   | C1 preflight and fault scenarios                             |
| T0B   | Antenna installation, supports, towers and grounding safety                                                        | C3 site assessment (no real climbing instruction)            |
| T0C   | RF exposure, radiation types, proximity, power/duty cycle                                                          | C3/C4 hazard recognition and reference                       |

### General coverage matrix (verified 2023–2027 baseline)

All 35 current syllabus groups are mapped. Reconcile against the replacement 2027–2031 pool as a release gate. Explicitly include lesser-used procedures and concepts through laboratories and reference material, even when they do not fit the main story.

| Group | Required knowledge area (paraphrased)                                                        | Primary chapter / activity                                               |
| ----- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| G1A   | General privileges, primary/secondary allocations                                            | C5 class-aware HF band selector                                          |
| G1B   | Antenna structures, engineering practice, beacons, prohibited/retransmitted traffic          | C7 infrastructure and regulatory scenarios                               |
| G1C   | Power restrictions, data standards, 60-meter rules                                           | C5/C7 rules-pack operating exercise                                      |
| G1D   | Exam administration, VE/VEC, temporary identification, element credit, remote operation      | C7 reference and licensing scenarios; actual exam transition             |
| G1E   | Control types, repeater rules, third-party traffic, ITU regions, automatic digital operation | C7 network coordination case                                             |
| G2A   | Voice operating conventions, sideband, DX, transmitter setup                                 | C5 distant voice contact                                                 |
| G2B   | Effective operation, band plans, interference cooperation, drills/emergency and RACES        | C5/C8 shared-band/net task                                               |
| G2C   | CW operating, procedural/Q signals, break-in                                                 | C5/C7 Morse operating simulator (speed proficiency not a licensing gate) |
| G2D   | Monitoring program and HF operations                                                         | C5/C8 station monitoring and operating practice                          |
| G2E   | Digital operating procedures                                                                 | C7 message/weak-signal task                                              |
| G3A   | Solar/geomagnetic conditions and indices                                                     | C5 simulated propagation forecast                                        |
| G3B   | MUF/LUF, short/long path, ionospheric refraction and conditions                              | C5 plan and compare paths                                                |
| G3C   | Ionospheric regions, critical frequency/angle, scatter, NVIS                                 | C5/C7 regional HF path experiments                                       |
| G4A   | Configuration and operation                                                                  | C5 HF station setup                                                      |
| G4B   | Test methods and instrumentation                                                             | C6 measurement capstone                                                  |
| G4C   | RFI, grounding and bonding                                                                   | C6 competing equipment fault                                             |
| G4D   | Speech processing, S meters and band-edge concerns                                           | C6 spectral/voice audio experiment                                       |
| G4E   | Portable/mobile HF and alternate power                                                       | C5/C8 field energy plan                                                  |
| G5A   | Reactance, capacitance/inductance, impedance, resonance/transformation                       | C6 AC and matching lab                                                   |
| G5B   | dB, dividers, electrical power, RMS and PEP                                                  | C6 measurement and calculation                                           |
| G5C   | Series/parallel RLC and transformers                                                         | C6 circuit analysis                                                      |
| G6A   | RLC parts, rectifiers, solid-state components, tubes, batteries                              | C6 component and old-equipment diagnosis                                 |
| G6B   | Analog/digital IC, MMIC, displays, RF connectors, ferrites                                   | C6/C7 parts bench and RFI case                                           |
| G7A   | Power supplies and schematics                                                                | C6 regulation/rectification lab                                          |
| G7B   | Digital circuits, amplifiers and oscillators                                                 | C7 logic/stage sandbox                                                   |
| G7C   | Transceiver design, filters, oscillators and DSP                                             | C6/C7 receiver chain experiment                                          |
| G8A   | AM/FM/SSB, envelope, digital modulation, overmodulation, budgets/margins                     | C5/C7 modulation and link lab                                            |
| G8B   | Frequency conversion, bandwidth, deviation, intermodulation                                  | C7 spectrum and mixer lab                                                |
| G8C   | Digital emissions and tradeoffs                                                              | C7 weak-signal and message reliability                                   |
| G9A   | Feed-line impedance/loss, SWR calculation/measurement/effects and matching                   | C6 compare real tradeoffs                                                |
| G9B   | Dipoles and monopoles                                                                        | C5 build/compare HF antennas                                             |
| G9C   | Directional antennas                                                                         | C7 beam and direction-finding tasks                                      |
| G9D   | Specialized antenna types and applications                                                   | C7 loops/other specialized antenna comparisons                           |
| G0A   | RF safety, guidelines, routine evaluation                                                    | C6/C8 simulated exposure assessment; current reference                   |
| G0B   | Shock, fusing, interlocks, wiring, grounding, antenna/tower hazards                          | C6/C8 safe deployment and inspection                                     |

### Release coverage audit

Automate validation that every active group and question has at least one stable objective mapping, every objective has source/attribution and a learn/practice/independent demonstration path, every critical safety/regulatory objective has explicit reference and verified scenario, and withdrawn items are excluded from current exams. Group mapping alone is insufficient: author all specific concepts in the selected version and formally record unmapped new/changed questions.

For areas that do not translate naturally into post-catastrophe action (license renewal, exam administration, statutory details, specific mode conventions), use a concise real-world manual plus a contextual scenario or retrieval exercise. Never invent fictional rules and present them as FCC requirements. No unsupported claim of completeness until the selected pool is fully audited at item/objective level.

## 8. Simulation architecture and fidelity

Build reusable domain packages, independent of the story and UI. Simulate at the lowest fidelity that preserves the learning objective. Provide reference-model settings, units, assumptions, expected error, and limitations for every model. A prettier visualization is not proof of higher fidelity.

| Subsystem         | Initial model                                                                               | Expanded campaign model                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Electrical        | Ideal DC components with nodal analysis, open/short faults, power and battery energy        | AC phasor RLC, transformers, rectification/regulation approximations, logic and simplified amplifier stages                                                         |
| Antenna           | Analytic dipole/monopole length and directional/polarization patterns; declared assumptions | Basic pattern families for Yagi/loops/specialized antennas; matching, complex impedance, ground/elevation approximations                                            |
| Transmission line | Characteristic impedance, attenuation, mismatch, SWR                                        | Frequency-dependent cable parameters, reflection coefficient and transformer/matching comparisons                                                                   |
| VHF/UHF RF link   | Link budget, terrain obstruction, horizon and simple fade/noise                             | Approximate diffraction, multipath, modeled repeater coverage, channel interference and local conditions                                                            |
| HF                | Discrete band/path/time/condition scenarios                                                 | Simplified ionospheric path envelope, MUF/LUF, NVIS, solar indices, skip zones, variability and confidence; not a forecast                                          |
| Signals/receivers | Narrow audio-band effects, FM/SSB/CW examples, filter/noise response                        | Sampled baseband/IQ where appropriate, FFT, modulation/demodulation, mixer and intermodulation demos, representative digital codecs or explicitly behavioral models |
| Satellite         | Simplified orbital pass geometry and Doppler demonstrator                                   | Packaged sample orbital elements and pass predictions; no claim of live constellation availability                                                                  |
| Digital modes     | Authored examples plus behavioral error/rate/SNR models                                     | Implement selected real protocol codecs from verified specs/test vectors when valuable; distinguish emulated and interoperable modes                                |
| Ecology/network   | Authored NPC states, scheduled signals, message propagation                                 | Multiple stations, repeaters, nets and changing link opportunities                                                                                                  |

Reference equations for test fixtures, not exhaustive physical models:

- V = I R; P = VI; energy in Wh = average W × hours.
- Wavelength = c/f; approximate free-space resonant lengths with declared correction assumptions.
- Free-space loss in dB = 20 log10(d in km) + 20 log10(f in MHz) + 32.44, for its applicable conditions only.
- Link received power in dBm = transmitter dBm + antenna directional gains dBi − all losses dB. Compare to receiver noise/threshold; calculate SNR separately.
- Reflection coefficient Γ = (Zload − Z0)/(Zload + Z0); SWR = (1+|Γ|)/(1−|Γ|) for the modeled lossless reference case. Handle |Γ|=1 and singular inputs explicitly. Do not infer radiation efficiency solely from SWR.
- In AC circuits, X_L = 2πfL, X_C = −1/(2πfC) under a phasor convention; distinguish instantaneous, RMS and peak quantities.

Use validated units (Hz, meters, W, V, A, ohm, dB/dBm/dBi), explicitly typed conversions, finite numeric bounds and solver diagnostics. Keep UI display rounding separate from internal values. Match visual changes to computed values. Provide deterministic seeded stochastic variation and bounded error. Precompute static terrain visibility where practical.

A low-fidelity simulation must not imply that it predicts reliable real-world communication or physically safe exposure. RF safety scenarios assess principles, procedures and risk recognition; any numerical tool used for actual compliance needs independent validation, current regulatory guidance, and explicit scope. Physical experiments are optional and require qualified guidance where appropriate. Simulated damaged batteries, mains equipment, high-voltage circuits and towers are not step-by-step real-world repair guides.

## 9. Browser architecture: static-first, local-first

### Architecture decision

**Build a client-side modular monolith using TypeScript, compiled to static files.** Prefer the user's existing Vue background. Avoid a backend even during early development unless a later, independently justified requirement calls for one.

```mermaid
flowchart TD
  CI[Git repository + build/test CI] --> HOST[Static host / GitHub Pages]
  HOST --> PWA[Browser app + service worker]
  PWA --> UI[Vue UI / map / instruments]
  UI --> CORE[Game command and state engine]
  CORE --> WORLD[World, narrative and missions]
  CORE --> LEARN[Concept mastery + scheduler]
  CORE --> SIM[Simulation domain packages]
  SIM --> WORKERS[Dedicated worker calculations]
  SIM --> AUDIO[Web Audio output]
  CORE --> SAVE[(IndexedDB saves + evidence)]
  SAVE --> PORT[Portable save import/export]
  HOST --> DATA[Versioned JSON chapters, curriculum and assets]
  DATA --> PWA
```

Only the host serves files. GitHub Actions is a **build-time** pipeline, not a gameplay backend. The player downloads HTML/CSS/JS/assets and content packs; all commands are interpreted locally. A PWA service worker caches the app and downloaded content. No API keys in frontend code, runtime cloud database, account or hosted inference.

### Proposed stack and reasons

| Layer                        | Initial selection                                                           | Constraint                                                       |
| ---------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| App shell and panels         | Vue 3 + TypeScript + Vite                                                   | Accessible semantic DOM controls, familiar stack                 |
| State                        | Plain typed domain state/reducers; Pinia optional for UI state              | One authoritative save state; avoid duplicate sources of truth   |
| World view                   | Vue/CSS and Canvas 2D to start; PixiJS or Phaser if exploration requires it | Do not adopt two game engines; choose after prototype            |
| Schematic/instrument visuals | SVG/Canvas and DOM controls                                                 | Keyboard/touch equivalent; no inaccessible canvas-only functions |
| Physics                      | TypeScript pure functions; typed arrays and optional workers                | Deterministic tests; optimize after profiling                    |
| Audio                        | Web Audio API; original clips, locally synthesized RF audio effects/Morse   | User gesture to enable sound; transcripts; no hardware PTT       |
| Storage                      | IndexedDB (Dexie optional), Cache Storage for assets                        | Separate authoritative saves from disposable caches              |
| Validation                   | JSON Schema or Zod, generated TypeScript types                              | Validate content and imported saves                              |
| Test                         | Vitest, fast-check optional, Playwright                                     | Numerical, property, scenario, browser and offline coverage      |
| Distribution                 | Vite static build, manifest, service worker (Workbox or equivalent)         | HTTPS and scoped paths; installability optional                  |

Use npm or pnpm with lockfile and pinned dependencies. No WASM unless an independently tested JS prototype proves inadequate or an existing portable solver is justified. Do not require WebGPU, WebUSB, Web Serial, browser background scheduling, or cross-origin-isolated SharedArrayBuffer. Web Audio, Web Workers and ordinary rendering paths suffice for the base concept.

### Module boundaries

```
apps/web/                    Vue shell, routes, accessibility, adapters
packages/domain/             IDs, units, entities, commands, events, schemas
packages/game/               deterministic state transitions, inventory, time
packages/world/              map, sites, operators, signal schedules
packages/simulation/
  circuits/
  antennas/
  rf/
  modulation/
  equipment/
packages/learning/           prerequisites, evidence, mastery, scheduler
packages/regulations/        versioned class/band/mode checks and references
packages/content/            manifest and content parser, validation, loading
packages/persistence/        IndexedDB, migration, export/import
content/
  chapters/
  scenarios/
  equipment/
  concepts/
  curriculum/                T2026, G2023, G2027 (after verified import)
  reference/
assets/                      art, audio, diagrams, attribution manifest
tools/                       content compiler, coverage audit, fixtures
tests/                       cross-package scenarios and end-to-end
.github/workflows/           build, validate, test, publish static artifact
```

This is a proposed workspace layout, not a requirement to create separate repos or publish every package. Group interfaces first; split physical packages only when independently useful.

UI emits typed commands such as `SetFrequency`, `ConnectComponent`, `MeasureVoltage`, `AttemptContact`. The game validates commands, calculates domain changes, emits events such as `SignalReceived` and `FaultObserved`, then evaluates mission and learning rubrics. The learning engine consumes specific assessed evidence (not every button click). Persist domain state atomically. Rendering subscribes to derived view data; no physics is hidden inside Vue components.

Use a seeded pseudorandom generator, explicit simulation clock and reproducible scenario seeds. World simulation is event-driven or fixed-step where needed; do not simulate every global signal continuously. Worker interfaces are typed and versioned; the UI receives snapshots/progress. Cache expensive deterministic calculations by relevant inputs and invalidate on changes. Audio rendering may be nondeterministic at sample scheduling level; game outcomes cannot depend on hardware audio timing.

### Content format (illustrative)

```yaml
schemaVersion: 1
id: ch03.beyond-the-ridge.variant-a
chapter: 3
scenarioSeed: 321
requiredContent: [core-radio, chapter-03]
goals:
  - id: contact-established
    evaluator: radio.contact.valid
  - id: cause-identified
    evaluator: diagnosis.evidence-supported
concepts:
  - id: operating.repeater-access
    criteria: [select-channel, configure-offset, configure-tone, valid-contact]
    curriculum:
      - pool: technician-2026
        groups: [T2A, T2B]
assessment:
  independent: true
  hintPolicy: record-assistance
  retryPolicy: recoverable
variants:
  generator: repeater-link-variant-v1
  parameterSet: regional
references: [ref.operating.repeaters, ref.rf.terrain]
```

Compiled content contains only whitelisted evaluator/action IDs plus validated data. No downloaded arbitrary JS, eval, inline scripts, or executable mission plugins. CI checks duplicate IDs, graph cycles where prerequisites must be acyclic, asset references, reachable required story milestones, scenario validity, curriculum version validity and coverage. Authored dialogue and clues should support localization and text alternatives from the outset.

### Persistence

IndexedDB stores profile/settings, campaign snapshot, active mission and deterministic seed/RNG state, simulated time, inventory, clue and contact log, lab projects, concept evidence and derived mastery. Use transactions and schema versioning. Keep last-known-good checkpoint and a bounded rolling backup, plus a bounded event journal for recovery and evidence; do not retain unlimited raw telemetry.

- Autosave after meaningful transactions, mission milestones, and regrouping. Save on visibility changes as an extra measure, not sole persistence.
- Keep campaign, save schema, release, simulation-model and curriculum pack versions separate; migration fixtures for every supported save version.
- Prevent concurrent writes across tabs using a supported lock/lease and stale-lock recovery; second tab read-only or explicit takeover.
- Check quota and show errors instead of pretending to save. Request persistent storage where supported; browsers may deny the request [R11].
- Export a portable, version-tagged JSON/ZIP save (includes required content IDs, checksum and metadata, not scripts). Import validates untrusted input, bounds size and values, handles newer/older versions, offers preview and explicit replacement or new save slot. Do not silently replace a user's only save.
- A client-side checksum catches accidental corruption, not cheating. Users can inspect/modify saves; acceptable for a single-player game.
- Browser storage is origin-specific and can be deleted/evicted. Changing hostnames, private browsing or clearing site data can lose access. GitHub Pages project sites on the same owner origin need per-game storage names and scoped service worker/cache IDs. Different paths are not separate origins. Manual save export/import is the cross-device and migration solution. No default telemetry.

### Offline-first distribution

Precache the minimal shell, core manuals, essential assets and Chapter 1; offer explicit download of later chapters, optional voices, and full campaign. After a pack is successfully downloaded and verified, all its critical play paths must work offline. Show download size, progress, installed status, and retry. Use atomic content-pack manifests; never mark a partially cached chapter ready. Fall back to text and simpler visuals when optional audio/art is unavailable.

Service workers must be registered within the project path and served securely. Use immutable, content-hashed assets and versioned pack caches; keep save data exclusively in IndexedDB, not cache. The player approves updates at safe boundaries; do not blindly activate incompatible code mid-mission. Stage and validate content/schema migrations, retain a compatible previous pack/app until new boot succeeds where feasible, and surface explicit recovery instructions. Test loss of cache separately from loss of saves. Offline capability requires a previous successful download; no promise that first visit works without connectivity.

### GitHub Pages deployment [R9–R10]

1. Create a repository. Build and deploy with GitHub Actions on approved release or main changes after checks.
2. Vite builds `dist/`; include a web app manifest, icons, versioned pack manifests and relative asset URLs.
3. Use Vite `base: '/<repository>/'` for a project URL such as `https://<owner>.github.io/<repository>/`; use root base for an appropriate root/custom-domain deployment. Derive service worker scope and asset URLs from the same base.
4. Prefer hash routing for SPA views and shared deep links on pure static hosting, avoiding dependence on a rewrite rule. Use HTTPS.
5. CI validates curriculum packs and asset licenses, runs unit/property/contract/scenario tests, builds, then smoke-tests production output under the intended project prefix including offline reload. Deploy artifact with Pages actions; publish release manifest and notes.
6. Budget distribution size. GitHub Pages has usage quotas and use restrictions; do not assume it is a free CDN for a commercial SaaS product. Recheck hosting terms and limits before a large release or monetization. Static architecture can move to another static host without changing domain packages.

### Static hosting limitations and optional extensions

| Feature                            | Base game                                     | If desired later                                                                                                        |
| ---------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Solo game, NPCs, simulations, labs | Entirely local                                | None                                                                                                                    |
| Cross-device saves                 | Export/import by player                       | Opt-in sync adapter with separate provider/auth                                                                         |
| Leaderboard or shared economy      | Not included                                  | Service needed for trust/anti-cheat; avoid scope creep                                                                  |
| Multiplayer                        | Not included                                  | Optional peer-to-peer with signaling/STUN/TURN tradeoffs; not a backend-free guarantee                                  |
| Live external data                 | Bundled snapshots and fictional simulation    | Explicit opt-in fetch from public CORS-enabled endpoints; cached fallback                                               |
| Real SDR                           | Excluded from core; offline sample clips/data | Receive-only user-provided recordings or supported public SDR links, with external availability and privacy limitations |
| Runtime conversational AI          | Authored local dialogue                       | Optional local model only if justified; external services require explicit opt-in and no embedded secret                |
| Analytics                          | Local evidence and voluntary export           | Explicit consent, minimal data, retention policy                                                                        |
| Notifications                      | In-session due tasks                          | Non-essential; background APIs are inconsistent                                                                         |

Static files are visible to players: story spoilers, answer keys, and mechanics cannot be kept secret. Keep assessment claims humble. Browser-side logic cannot provide trusted external certificates. Future services must be separate adapters; none may be required for the base game.

## 10. User interface, accessibility, and presentation

Recommended visual direction: atmospheric 2D top-down/isometric exploration and station screens, with detailed virtual equipment front panels and an original compact instrument style. Prototype with simple art before commissioning high-volume assets.

Primary navigation: Shack, Radio, Workbench, Map/Expeditions, Log, Investigation, Field Manual. Status display shows only actionable information (power, active radio, selected band/mode, active mission, communications). Avoid clutter and redundant XP/retention badges. Critical radio/measurement states have text, symbols, audio and visual cues.

- Desktop mouse/keyboard and touch-friendly tablet controls; resizable and zoomable interfaces. Phone access may prioritize a responsive instrument and log experience over a full expedition view.
- No audio-only or color-only requirements. Caption radio messages; offer equivalent decoding/reading interaction for hearing differences. Use distinguishable patterns and text, independent volume controls and pause.
- Accessible form controls with labels, keyboard focus, reduced motion, high contrast, text size, and an accessible list/table view of map and circuit information.
- Clear support for unfamiliar units and notation. Reference links explain calculations, not just answers. Real-world rules versus fictional charter versus simulator simplification are explicitly labeled.
- Do not use flashing or jarring effects as default clues. No required microphone or real personal/location data. Original or appropriately licensed art, sound, and recorded voices; attribution manifest.

## 11. Validation and engineering quality

### Verification layers

1. **Unit/fixture tests:** verify numerical equations, units, bounds, edge cases, circuit/antenna behavior and regulatory pack rules against known examples.
2. **Property tests:** conservation/power bounds where applicable, loss monotonicity under fixed assumptions, invariance to unit display, deterministic replay; don't assert oversimplified relationships as universal physics.
3. **Protocol/equipment scenarios:** known correct/incorrect configurations, interference, lawful operating examples, known-good recorded/codec test vectors where real implementations exist.
4. **Narrative/content tests:** story reachability, alternate solutions, no dead ends on critical losses, consistent evidence and clue recovery.
5. **Learning tests:** no mastery from mere exposure, repeated answer reveal or lucky tuning; hints tracked, scheduler robust to timestamp changes, concept remapping and pack migration.
6. **Curriculum audit:** active question/group-to-objective completeness, supported exam versions, correct stratification and scoring, sources and reviewer evidence, expired/withdrawn items.
7. **Browser end-to-end:** cold start, static subpath navigation, offline reload, optional asset failure, saved game migration, concurrent tabs, manual export/import, quota failures, update recovery, keyboard/touch/audio behavior. Test mainstream desktop and tablet browsers, including Safari where supported.
8. **Review:** licensed operators review procedure/regulation, antenna and RF models; electronics specialist reviews circuits and safety; learning-design reviewer checks objectives and assessments. Independently compare observed real test fixtures to modeled results. Document deviations and known unsupported cases.

### Learning effectiveness evaluation

Recruit novices, partially prepared exam candidates and experienced operators. With consent, collect minimal pre/post concept and transfer assessments, delayed retention (e.g., after 7 and 30 days), optional practice exam outcomes, and feedback on fun and frustration. Compare to an appropriate study-only or alternate-task group if feasible; distinguish time spent, prior knowledge, and self-selection. Use local anonymous evidence exports in early testing. Evaluate voluntary return and completed missions alongside knowledge, not raw screen-time maximization. Report confidence intervals/limitations for small samples; do not claim game superiority or guaranteed licensing outcomes without evidence.

### Initial performance/design targets (to validate)

- Core first-load compressed JS budget ~500 KB or less before optional engine assets; core download under ~20 MB, optional chapter/art/audio packs separately downloaded. These are design targets, not measured results.
- Interactive control response generally under 100 ms; worker calculations report progress and can be canceled. Aim for 30 fps on supported modest tablets and 60 fps where practical; throttle simulation when hidden.
- No online dependency for a downloaded chapter; test offline save and resume.
- Accessible text equivalent for every plot-critical signal, map clue and instrument readout.
- Test installation and storage behavior on real devices; installed PWA is a convenience, not a requirement.

## 12. Development roadmap

Capacity estimates are intentionally omitted pending prototype/team constraints. Treat milestones as testable slices, not calendar promises.

| Milestone                     | Deliverable / acceptance                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| M0 — Model spikes             | Test circuit and RF link fixtures, tuning/audio demo, IndexedDB/export, static deploy under repository subpath; choose acceptable art/world renderer                                 |
| M1 — First Contact            | C1–early C2 vertical slice: mentor, receiver, simple power circuit, tuning, first contact, one expedition, log, persistent state, concept evidence, downloaded chapter works offline |
| M2 — Regional network         | Repeater, terrain, basic antennas/SWR, portable kit, expanded field missions, NPC scheduling, net procedure and diagnosis; prove alternate solutions and delayed transfer            |
| M3 — Technician narrative arc | Chapters 1–4 complete; all current T objectives audited and reviewed; optional stratified exam; satellite/digital/reference scenarios; standalone satisfying arc                     |
| M4 — HF simulation            | C5 and core General HF propagation, power/matching and operating tools; verify model limitations and transfer tasks; import/reconcile active G curriculum                            |
| M5 — General campaign         | Chapters 6–8 and final mystery/network capstone; all active General objectives reviewed/audited; practice exam; Technician retention                                                 |
| M6 — Release hardening        | Accessible responsive UI, offline and migrations, content validation, realistic quality targets, safety/legal review, retention/playtest evidence                                    |
| Later expansion               | Amateur Extra content, expanded world, advanced solvers or receive-only integrations, optional cross-device features only if justified                                               |

**M1 scope discipline:** use placeholder art and a small map, two or three authored contacts, a minimal power circuit and receiver, realistic units and one fully analyzed concept path. No physically complete HF solver or massive story graph. Demonstrate the loop first, then invest in breadth.

Example M1 acceptance criteria:

- New player can reach first valid simulated reception/contact with mentor guidance, then solve a changed configuration independently.
- Toggle wrong frequency, mode or supply state and observe meaningful diagnostics; correct changes restore expected behavior in fixture tests.
- Player can build and measure a basic virtual DC circuit and later diagnose a related fault without answer disclosure.
- One field trip acquires needed parts without random gating; a missed clue has a recovery path.
- App works from a static project URL, first downloaded chapter plays in offline mode, save reloads deterministically, exported save imports into clean storage.
- Content schema maps each included task to concepts and the relevant current T group. This is a partial slice, not full Technician coverage.

## 13. Risks, decisions, and open questions

| Risk                                                        | Mitigation                                                                                                                                    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Simulation scope becomes a physics research project         | Start with small, interpretable models; label abstractions and validate against fixtures; use scenario-based approximations where appropriate |
| Educational requirements overwhelm fun                      | Evaluate story-first engagement; integrate opportunities rather than compulsory quizzes; maintain optional reference and targeted review      |
| A cinematic open world overwhelms indie resources           | Compact scenes/node map, reusable instrument panels, authored NPC schedules, static content                                                   |
| Narrative and mystery force one answer or rare transmission | Multiple corroboration routes, authored backbone, recoverable clues                                                                           |
| Exams and laws change                                       | Stable concepts, versioned pools and regulations, item-level diff/audit, date selection                                                       |
| Fiction normalizes unsafe/unlawful real behavior            | Separate charter from FCC guidance, never connect to RF hardware, safe virtual-only experiments, reviewed real-world manual                   |
| Browser storage loss/updates                                | Export/import, persistence request, versioned migrations, cache separation, clear recovery                                                    |
| Audio/compute/storage budgets                               | Lazy assets, optional voices, worker calculations, seeded event-driven world, profile on modest devices                                       |
| Client tampering, answer exposure                           | Explicit single-player trust model; no authoritative certification or competitive ranking                                                     |

Decisions made in this draft, subject to user approval:

- Eight chapters, with the Technician arc ending after Chapter 4 and General after Chapter 8.
- Fictional region rather than real geography; hopeful reconstruction focus, no core combat/survival-stat system.
- Mentor physically present initially, no committed name or catastrophe cause.
- Single-player, local-only saves with portable export/import, modular TypeScript/Vue approach, expedition nodes or compact scenes rather than a full open world.
- Real-world US regulatory scope; general engineering principles portable elsewhere.
- No compulsory practice exam gates, no Extra completeness requirement, and no assumed hardware purchase.

Next design questions:

1. Is the catastrophe ultimately grounded in plausible science or speculative science fiction? Build a mystery bible before final chapter scripting.
2. What level of physical expedition gameplay is desirable: point-and-click scenes, map-based choices, or top-down movement?
3. How much equipment realism versus abstraction feels satisfying to both novices and licensed operators? Prototype the receiver and lab before deciding.
4. What art style, resources, and accessibility device matrix can the team sustain?
5. Which optional General 2027–2031 changes introduce genuinely new concepts, versus revised legal details or question wording? Resolve before final General campaign content.
6. Project licensing, public-domain source tracking, third-party library/asset review, and whether the game is open-source.

## 14. Sources and implementation references

Sources checked 2026-12-28. These are authorities and research inputs, not claims that the proposed game mechanics have already been implemented or empirically validated.

- **R1** Dunlosky et al. (2013), _Improving Students’ Learning With Effective Learning Techniques_. Practice testing, distributed practice, interleaving and other techniques. https://journals.sagepub.com/stoken/rbtfl/Z10jaVH/60XQM/full
- **R2** Roediger & Butler (2011), _The critical role of retrieval practice in long-term retention_. https://pubmed.ncbi.nlm.nih.gov/20951630/
- **R3** Butler (2010), _Repeated testing produces superior transfer of learning relative to repeated studying_. https://pubmed.ncbi.nlm.nih.gov/20804289/
- **R4** ARRL Part 97 text, including examination element standards; verify against current eCFR before regulatory content ships. https://www.arrl.org/part-97-text
- **R5** NCVEC official 2026–2030 Technician pool landing page and Feb. 19, 2026 errata. https://ncvec.org/index.php/2026-2030-technician-question-pool
- **R6** NCVEC official 2023–2027 General pool, sixth errata Feb. 4, 2026, syllabus and pool. https://ncvec.org/downloads/General%20Class%20Pool%20and%20Syllabus%202023-2027%20Public%20Release%20with%206th%20Errata%20Feb%204%202026.pdf
- **R7** ARRL, December 24, 2026 announcement of 2027–2031 General pool. https://www.arrl.org/news/a-new-general-class-amateur-radio-license-exam-question-pool-takes-effect-july-1-2027
- **R8** NCVEC upcoming General pool landing page (linked by R7; detailed new syllabus was not retrievable in this research session). https://ncvec.org/index.php/2027-2031-general-pool-and-syllabus
- **R9** GitHub Pages static hosting documentation and limits. https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages ; https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- **R10** Vite, static deployment including repository base path and Pages Actions. https://vite.dev/guide/static-deploy.html
- **R11** MDN, browser storage quotas, eviction, persistence requests. https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria ; https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
- **R12** MDN, service worker architecture and offline operation. https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers ; https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation
- **R13** ARRL question pool landing page for exam-date verification and future errata. https://www.arrl.org/question-pools

Additional standards, component data sheets, signal/protocol specifications, applicable electrical and RF safety guidance, and independent reference calculations must be researched and recorded during implementation. This GDD is a design baseline, not a finished textbook or engineering verification report.
