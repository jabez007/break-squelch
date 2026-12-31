# Alpha 2 · Voices in the Static

## Try the same call twice

After The Regional Network, open **Traffic desk** and accept **The First Useful Message**. Tune to Riverbend on a working path. At the next listening window, choose **Receive message**. A dock winch at the sending station covers the gate letter. Mark the missing phrase. **Replay recording** starts at the meeting details, skips the station call and keeps the same gap.

**Request repeat** needs a path back to Nia. Try the wrong offset, then restore it. Check the missing letter, read back the note and pass it to Millcross on simplex. Rowan only responds after a successful relay and acknowledgment. This version of [encounter T03](break-squelch-technician-campaign-encounters.md#t03--the-first-useful-message) uses a meeting place for phonetic practice. The seed exchange remains available separately.

The two PR attachments start with a Regional Network save and run offline in Chromium. Both use the game controls. Nia calls at 0:08. The winch builds during the relay request and covers the gate letter at 0:13. Local replay preserves the gap at 0:19. At 0:22 Nia repeats just the meeting details. Both end with Rowan confirming the meeting point. The videos stay outside the game download.

## What the receiver knows

[Regional assessment](../src/network.ts) evaluates the actual rig, terrain, station watch and both paths. A readable incoming signal can carry a message even when the sender cannot hear Northlight. Readback, repeat and relay require a viable outgoing path. Landing watch requires direct contact. The desk checks the addressed operator again before accepting a receipt.

[Reception](../src/reception.ts) saves the original readable level. Each message variant has a stable ID and ordered phrase slots. The two lowest readable FM levels, 3 and 4 on this game's nine-step scale, lose one authored phrase. Stronger signals keep all words except for the gate overlap at the source. One requested repeat isolates the words with enough redundancy to recover them on any readable two-way link. A repeat can use a different route. Retuning alone never repairs an old recording.

The level cutoffs, one gap and successful slow repeat are teaching assumptions. Terrain and receiver settings affect the incoming level, but the game does not demodulate RF. Web Audio adds filtered noise and a voice low-pass filter. The hiss waveform varies. It never decides which words survive. The regional voice channels require FM. First Contact retains its own receiver and cues.

[Readback](../src/Readback.vue) gets the same ordered parts as [playback](../src/scene/SignalStrip.vue). An erased slot has no word choices or clean audio. The build caches every clip for offline use, but playback never requests an erased word. Captions appear one phrase at a time. The readback controls and explanation appear when the call ends. **Stop playback** shows the full received text immediately. Returning to a saved message leaves playback to the player. The player can select phrases, mark uncertainty or type. Matching accepts case, spacing, punctuation, digits, the gate letter and a small set of equivalent readings. A question mark, a missing field or a reversed quantity blocks confirmation. Free-form paraphrase grading is outside the model.

At Bellweather, [packet and satellite reception](../src/echoRadio.ts) keep their own checksum, interference and Doppler rules. [The archive bench](../src/EchoBench.vue) displays the result and allows playback as a text record. A rejected frame supplies no new register. The folder still requires the verified register. The bulletin remains a partial paper record, with no live reply or new provenance.

## Evidence and saves

The [traffic record](../src/trafficRecord.ts) stores a masked copy until the player recovers the missing information. A repeat records time, frequency and level. A guided reveal records its time and marks the task guided. The original signal remains available during readback. The current development format accepts Alpha 1 records without reception fields as already received. It never recalculates past observations. A new save with these fields requires the new build.

The [net](../src/watch.ts) preserves the first check-in text. A repeat uses the same listen, identification, busy-channel and path checks as a call. In the drill Rowan reads back the wrong ramp. Accepting that location leaves the priority message pending. Correct it over a working path before releasing routine traffic. Drills keep the original signed log. Seed receipts confirm the allocation of six bags, four for Riverbend and two for Millcross. They establish no physical delivery.

The [curriculum links](technician-2026-2030.md#alpha-2-operating-evidence) use the existing support and transfer model. Reading captions, replaying, marking uncertainty and requesting a repeat carry no assistance penalty. A rejected copy or incorrect net decision gives feedback. A hint or explicit reveal counts as guidance. Transfer requires an independent action in the changed context. No exam credit comes from the story.

## Asset manifest

[Local MP3 files](../src/scene/voice/) include 18 synthetic voice clips generated for the game with OpenAI Sound and one original synthesized motor effect. The 19 new files total 793,124 bytes. The project uses the same output terms as [Alpha 1](alpha-1.md#asset-manifest). See the [OpenAI terms of use](https://openai.com/policies/terms-of-use/) and [service terms](https://openai.com/policies/service-terms/). No third-party recordings, model files or online speech calls ship.

| Speaker | Clips | Use |
| --- | --- | --- |
| Nia Serrano | `gate-faded`, `gate-clear`, `reply-0…2`, `net`, `watch-0…1`, `niaAck` | Meeting point, seed reply, net opening, priority traffic and receipt |
| Rowan Hale | `offer`, `seeds-0…2`, `rowanAck`, `thanks` | Seed offer, final receipt and meeting response |
| Ev Calder | `archiveLead`, `beyond` | Bellweather introduction and watch ending |
| Imani Bell | `boxes` | Arrival in the records room |

Rowan and Ev continue their Alpha 1 takes. Nia and Imani use separate catalog voices. Nia opens with "Northlight, this is Riverbend. Please relay to Rowan at Millcross." Nia gives the relay request and meeting details in one take. We eased the pace of each phrase without changing her pitch. She pauses briefly after "Northlight" and moves straight from "Millcross" into the meeting details. The `gate-faded` voice track omits the entire gate letter, including both vowel sounds. The separate `winch` track starts quietly during “Please relay to Rowan at Millcross,” peaks over the gate letter and fades through “at noon.” Nia’s voice loses level and high frequencies as the winch builds. Turning down Radio cannot uncover the missing word.

The [mixer](../src/scene/audio.ts) starts both tracks together. Local replay starts 4.27 seconds into both tracks, just before “Meet at gate.” The clear repeat plays the original meeting details without the winch. [Captions](../src/scene/SignalStrip.vue) follow the mixer’s playback position, including the replay offset. The [cue timer](../src/scene/cues.ts) counts time in the visible tab when sound is muted or a clip fails to load. We cut 0.47 seconds of silence after "Good" in Rowan’s original `thanks` clip. The spoken audio is unchanged. His shared acknowledgment and First Contact clips are unchanged. The MP3s are mono at 32 kHz. [The mixer](../src/scene/audio.ts) keeps radio effects separate from voice, interface and ambience. Stopping, replacing or leaving a recording releases its noise override. The original paintings provide the instrument backgrounds. Touch layouts pair numbered locations with labeled buttons.

## Verification and limits

On the production build, 89 unit tests and 51 Chromium scenarios passed. Type checking, workflow lint and whitespace checks passed. Vite reported 595.08 kB for the main script and 195.80 kB compressed. The [project scripts](../package.json) and [CI workflow](../.github/workflows/test.yaml) define the automated checks.

The [unit tests](../tests/reception.test.ts) exercise retuning, partial exports, literal guesses, assisted access and an Alpha 1 copy. [Browser checks](../tests/voices.spec.ts) check the silent gap in the decoded voice, clip lengths, caption timing during a simulated 750 ms audio stall, replay offsets and receiver gain, then exercise muted touch input and offline reload. [Watch tests](../tests/watch.spec.ts) cover the new correction and the signed log. [Archive tests](../tests/echoes.spec.ts) check rejected frames, the receive-only register and the recorded beacon.

The landing operator, alternate practice messages and the ramp discrepancy use text and radio effects. No physical handset or screen reader was tested. The current browser checks use Chromium with emulated touch and reduced motion. Specialist curriculum review remains open. Vite still warns about the main JavaScript chunk exceeding 500 kB before compression.

For Alpha 3, try the recordings with listeners and a screen reader user. Test the touch layout on hardware. Use the existing simulated timestamps for rescheduling work and keep the real clock for delayed practice. Keep the first agreement and drill history separate when adding community follow-through.
