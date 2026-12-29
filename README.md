# Break-Squelch

The world went silent. Find out why.

In **First Contact**, Ev Calder's receiver has gone quiet. Trace the fault at
her workbench, search the band for a voice, and ride to Larch Depot for
the equipment you need to reply.

The story opens at Northlight Shack eleven months into the Silence. The
[game design document](docs/break-squelch-game-design-document.md)
proposes a larger campaign. The chapter plan, technology choices, and
expedition format remain open. The [draft world and narrative bible](docs/break-squelch-world-and-narrative-bible.md)
contains campaign spoilers and proposed explanations for the Silence.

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
  hiss models receiver noise. The dialogue uses text throughout.
- Millcross calls for ten minutes every half hour. Use **Skip to next window**
  to advance simulated time. You never need to wait in real time.
- Check the logbook for frequencies, witness accounts, and practice records.
  Ask Rowan about the Silence after you make contact to record their account.
  The simulation uses fictional station IDs and never transmits radio signals.

### Keep a backup

The game saves in IndexedDB and keeps one previous checkpoint. If you
tune quickly, it saves the latest setting after the current write finishes.
Wait for **Saved locally** before leaving. In **Settings**, choose **Export save**
before clearing site data or changing devices. To load a file, choose **Import save**, review
the mission step, and confirm replacement.

Earlier saves keep their mission progress. The original format did not store
transcripts, so imported calls appear as summaries. New saves preserve
the words you heard and the local time of each observation.

If both checkpoints are unreadable, use **Restart mission** or **Import save**
in Settings to replace the damaged progress. If a newer version wrote the
save, update the game to resume. This version leaves the save untouched.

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

## Verify the slice

```sh
npm test
npm run build
npx playwright install --with-deps --only-shell chromium
npm run test:browser
```

The [mission tests](tests/contact.spec.ts) run against the production build
in Chromium. They cover keyboard navigation, an offline contact, interrupted
repairs, portable saves, concurrent tabs, and recovery when storage fails.
The [update tests](tests/offline.spec.ts) check that the browser announces a
waiting update and rejects a stale copy of the page.

The original shack and depot illustrations in [src/art](src/art) were
generated for this game with OpenAI image generation. The build bundles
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
