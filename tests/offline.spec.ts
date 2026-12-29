import { test, expect } from '@playwright/test'
import { createServer } from 'node:http'
import { once } from 'node:events'

// Serve two worker builds at one origin without changing the shared preview.
for (const stale of [false, true]) {
  const scenario = stale ? 'a stale index cannot replace a working offline build' : 'an update waits for the player to close the game'
  test(scenario, async ({page, baseURL}) => {
    let updated = false
    const server = createServer(async (request, response) => {
      const path = request.url!
      const upstream = await fetch(new URL(path, baseURL))
      response.setHeader('Content-Type', upstream.headers.get('content-type')!)
      response.setHeader('Cache-Control', 'no-store')
      if (updated && path.endsWith('/sw.js')) {
        response.end((await upstream.text()).replace('break-squelch-first-contact-', 'break-squelch-first-contact-next-'))
      } else if (updated && stale && path.endsWith('/index.html')) {
        response.end('<html>Wrong build</html>')
      } else {
        response.end(Buffer.from(await upstream.arrayBuffer()))
      }
    })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    try {
      const address = server.address()
      if (!address || typeof address === 'string') throw Error('No preview port')
      await page.goto('http://127.0.0.1:' + address.port + '/break-squelch/')
      await expect(page.getByText('Offline ready')).toBeVisible()
      await page.getByRole('button', {name:'Inspect the circuit'}).click()
      await expect(page.getByText('Saved locally')).toBeVisible()
      updated = true
      const state = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready
        return new Promise<string>((resolve, reject) => {
          registration.onupdatefound = () => {
            const worker = registration.installing!
            worker.onstatechange = () => {
              if (worker.state === 'installed' || worker.state === 'redundant') resolve(worker.state)
            }
          }
          registration.update().catch(reject)
        })
      })
      expect(state).toBe(stale ? 'redundant' : 'installed')
      const message = stale ? 'Offline ready' : 'Update ready. Close all Break-Squelch tabs to use it.'
      await expect(page.getByText(message)).toBeVisible()
      await expect(page.getByText('DC voltmeter')).toBeVisible()
      const second = await page.context().newPage()
      await second.goto(page.url())
      await expect(second.getByText(message)).toBeVisible()
      await expect(second.getByText('DC voltmeter')).toBeVisible()
    } finally {
      server.close()
    }
  })
}
