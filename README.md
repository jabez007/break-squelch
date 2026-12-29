# Break-Squelch

The world went silent. Find out why.

Break-Squelch is a browser game about learning amateur radio. You salvage
equipment, build a station, and listen for the voices of other survivors.
Each contact brings you closer to finding out what happened.

The game is in pre-production. The [game design document](docs/break-squelch-game-design-document.md)
describes the campaign and the US Technician and General license topics it covers.

## Branches

Start a `feat/` or `fix/` branch from `development` and open a pull request
back to `development`. To release a tested change, open a pull request from
`development` to `vue`, the default branch. Both branches require two approvals
and resolution of review conversations. New commits dismiss stale approvals.

GitHub Pages serves the output from `main`. Keep source changes on the
development branches.

## Continuous integration

The [test workflow](.github/workflows/test.yaml) checks the workflows and
documentation on every branch push except `main`.

Once the root `package.json` exists, CI uses Node.js 24 to run `npm ci`,
`npm test`, and `npm run build`. The build must produce `dist/index.html`
and serve assets under `/break-squelch/`. Only a successful build on `vue`
starts the [Pages deployment](.github/workflows/deploy.yaml).
