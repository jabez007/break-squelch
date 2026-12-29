import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/break-squelch/',
  plugins: [vue(), {
    name: 'first-contact-offline',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).sort()
      if (!files.includes('index.html')) throw Error('Missing offline entry point')
      const worker = readFileSync('src/offline-worker.js', 'utf8')
      const version = createHash('sha256').update(worker).update(JSON.stringify(files)).digest('hex')
      this.emitFile({
        type: 'asset', fileName: 'sw.js',
        source: 'const cacheName = "break-squelch-first-contact-' + version + '";\n' +
          'const files = ' + JSON.stringify(files) + ';\n' + worker,
      })
    },
  }],
})
