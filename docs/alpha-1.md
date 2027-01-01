# Alpha 1 · A World You Can Enter

## Watch the same call in two builds

[Before · 21 seconds, silent](https://github.com/user-attachments/assets/56b2c0e9-eba2-48ad-a802-f5967293df09) · [Alpha 1 · 66 seconds, with sound and captions](https://github.com/user-attachments/assets/e28eacb6-cb2c-4927-8246-20c8aaa33a21)

[PR #8](https://github.com/jabez007/break-squelch/pull/8) hosts both recordings. They are outside the deployed site. Both use the production build in Chromium at 1280 × 800, with the network disabled after the first installation. Playwright operates the controls. The second recording uses the [First Contact voices](../src/scene/voice/). The browser captured game audio separately. We matched it to the video using the playback times of the six spoken clips.

| Time in Alpha 1 | What to look for |
| --- | --- |
| 0:00 | Choose sound and touch the meter in Northlight. Take two readings. |
| 0:07 | Import the same pre-reply save exported from the [merged Toolkit build](https://github.com/jabez007/break-squelch/pull/7). Identify the station and listen to Rowan. |
| 0:20 | Give the signal report. Rowan asks about Riverbend. Ev remembers the tower. |
| 0:38 | Open the regional radio, try the direct path and ride to Alder. Read the plate, probe the cabinet and return home. |
| 0:54 | Jump to a separate checkpoint after Seed exchange. Talk to Ev, visit Bellweather, recover the kit and measure the noise. |

The cuts through the save menu skip the depot repair and the intervening chapters. [First Contact](../tests/contact.spec.ts), [regional play](../tests/region.spec.ts), [traffic](../tests/traffic.spec.ts) and [the investigation](../tests/echoes.spec.ts) exercise those paths. The recordings show the controls and pacing. They cannot establish how first-time players feel about the experience.

## Why Vue owns the scene

The experiment used the same Northlight image and a pointer target in [Phaser](https://docs.phaser.io/phaser/concepts/scenes) 4.3.0 with its Canvas renderer, audio disabled. The full minified distribution cost 412,647 bytes gzipped. Injecting it locally into a running Chromium page through the first animation frame after scene creation took 314, 337 and 315 ms, with the art already cached. These timings include script injection. They do not estimate an optimized custom Phaser bundle or a network download.

A camera, sprite animation and a game loop would be useful for free movement. Here the player selects stationary objects. The canvas hotspot needed a parallel accessible control and a bridge for Vue focus and teardown. The shipped [scene host](../src/scene/WorldScene.vue) uses native buttons on an uncropped image. Changing to **List actions** lays out the same buttons in document order. Both layouts keep the same labels, conditions and actions. The list gives larger targets on narrow screens. There is no new renderer dependency, running canvas loop or GPU requirement.

[Place definitions](../src/scene/places.ts) hold stable keys, art, descriptions and percentage coordinates. A site change mounts the destination with a fresh list and image error state. CSS sizes the scene and draws the weather and lights. A failed image leaves the description and actions. Hidden documents pause the effects and audio, and reduced motion suppresses the transitions. The host releases its visibility listener on unmount.

[First Contact](../src/App.vue), [the regional station](../src/RegionalPanel.vue) and [the records room](../src/EchoPanel.vue) project the current site, equipment and available objects. They translate selections into existing commands for [play](../src/game.ts), [dispatch](../src/traffic.ts) and [journey](../src/echoes.ts). Closing a panel or inspecting the scenery takes no simulated time. The core controls travel time, station availability, evidence and assessment. A player can return to an unfinished bench or leave a site and come back. An imported save resets temporary views. Resuming a saved instrument may open directly on the instrument.

[Regional radio](../src/RegionalRadio.vue) starts with tuning, memory channels, mode, squelch and a call. Trying a path reveals station settings. Inspecting the service plate or tuning Alder reveals offset. A nonzero offset reveals tone. **Show all controls** bypasses this introduction without setting values or recording guidance. The optional terrain profile uses the existing simulation. The panel remembers revealed controls across visits in the session and reconstructs relevant controls from restored rig settings and progress. Standing Watch keeps the full rig.

## Sound and evidence

[Playback cues](../src/scene/cues.ts) follow successful game actions. A readable signal plays the call. Logging it records one-way reception and plays Ev's reaction. A valid identification gets Rowan's reply. The signal report establishes the two-way contact. Asking about the Silence remains a separate action. The log offers playback only for recorded exchanges. [Playback](../src/scene/Broadcast.vue) has no mission command interface. Skip or Escape returns focus to the operating controls. The text remains available in the instrument or log.

The [mixer](../src/scene/audio.ts) waits for a [browser activation gesture](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay). Master mute and four gain levels live in local storage under `break-squelch.sound`. Captions stay on. A saved sound preference still needs interaction after reload. The game remains usable in silence if storage or audio is unavailable. The [save codec](../src/save.ts) and [IndexedDB workflow](../src/progress.ts) are unchanged. No migration, extra save version or new campaign flags are needed.

## Asset manifest

| Files | Source and use |
| --- | --- |
| [shack.png](../src/art/shack.png), [depot.png](../src/art/depot.png) | Original First Contact artwork, reused unchanged. |
| [alder.webp](../src/art/alder.webp), [bellweather.webp](../src/art/bellweather.webp) | Original images generated for Break-Squelch using the shack as a style reference. WebP, 1942 × 809, 437,076 and 521,534 bytes. The paintings suggest the setting. The terrain model, meters and world clock supply operating data. |
| [Voice files](../src/scene/voice/) · call, listen, answer, tea, read, route, seed | Rowan Hale over the receiver. Source dialogue in [story.ts](../src/story.ts). |
| [Voice files](../src/scene/voice/) · ev, evmap | Ev Calder in the room. Source dialogue in [game.ts](../src/game.ts). |
| [Procedural effects](../src/scene/audio.ts) | Original Web Audio noise, filtered ambience, clicks, receiver hiss and voice filtering. The playback meter samples the voice bus. Room, trail, wind and rain are illustrative sounds. The mixer does no RF decoding or acoustic modeling. |

The nine MP3s total 438,444 bytes. OpenAI Sound generated two synthetic performances of the game's dialogue using catalog voices. See the [OpenAI terms of use](https://openai.com/policies/terms-of-use/) and [service terms](https://openai.com/policies/service-terms/). Each character has one continuous take. The edits match levels and split the takes at natural pauses for [caption timing](../src/scene/cues.ts). Rowan's clips play slightly slower and lower than the original take. The edit keeps the laugh after the tea line and shortens the pauses before "Over." The receiver opens once per transmission and keeps a low hiss between Rowan's phrases. Ev comes through without the radio filter.

Only the edited clips ship. Playback needs no model, voice pack or speech service. Later dialogue, including Imani's, remains text. Review casting and pronunciation with listeners before final recording.

[Vite](../vite.config.ts) includes the art and audio in the existing [offline cache](../src/offline-worker.js). Wait for **Offline ready** before disconnecting. The static Pages subpath is unchanged.

## Verification and limits

Local production builds compared development `e75544d` and Alpha 1 `19bcc18`. Each timing is the median of five new Chromium 161.0.8219.4 contexts on the same host. The timer runs from localhost navigation to decoding the first visible Northlight image. Each frame sample covers the next 30 intervals. Phone widths use a desktop browser viewport.

| Measurement | Before | Alpha 1 |
| --- | ---: | ---: |
| All files in dist, bytes before HTTP compression | 6,333,646 | 7,674,681 |
| JavaScript including worker, bytes gzipped per file | 180,214 | 188,362 |
| CSS, bytes before compression | 21,851 | 27,659 |
| Images and voice clips, bytes | 5,220,709 | 6,532,995 |
| Northlight at 1280 × 800 | 174 ms | 173 ms |
| Northlight at 390 × 800 | 166 ms | 161 ms |
| Median run’s 95th percentile frame interval, both widths | 17 ms | 17 ms |

An offline touch run measured click to decoded art. First arrival at Alder took 64 ms at desktop width and 105 ms at phone width. Repeat trips took 16–25 ms. Bellweather took 74 and 97 ms. The 105 ms sample warrants a real-device check against the [design targets](break-squelch-game-design-document.md). Small differences between runs fall within host variability. No network throttling, physical tablet, mobile Safari, Firefox or screen-reader qualification was performed.

The [project scripts](../package.json) and [workflow](../.github/workflows/test.yaml) passed locally with 80 unit tests, 45 Chromium scenarios, type checking, production build and workflow lint. The build still warns about the existing large JS chunk and Zod annotations. There is no configured application linter, formatter or complexity gate. [Scene regressions](../tests/scene.spec.ts) cover text fallback, focus, reduced motion, muted preferences and offline replay with unchanged save bytes. The investigation and regional suites cover hotspot gating, incorrect offsets, alternative routes and return travel.

## Alpha 2

Watch first-time operators locate the meter, interpret the service plate and return to the room on a phone. Check touch targets, keyboard focus and spoken labels with assistive technology. Prioritize the planned message-copy interaction and voice direction for later contacts. Keep any replay controls separate from canonical evidence. Specialist validation of the [Technician activities](technician-2026-2030.md) remains open. General-class work stays deferred.
