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
      const packages = [
        'vue', 'idb', 'zod', '@lucide/vue',
        '@fontsource/barlow', '@fontsource/barlow-condensed', '@fontsource/ibm-plex-mono',
      ]
      const notices = packages.map(name =>
        name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8')
      ).join('\n\n')
      this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: notices })
      const files = Object.keys(bundle).sort()
      if (!files.includes('index.html')) throw Error('Missing offline entry point')
      const worker = readFileSync('src/offline-worker.js', 'utf8')
      const hash = createHash('sha256').update(worker)
      for (const file of files) {
        const output = bundle[file]
        hash.update(file).update(output.type === 'asset' ? output.source : output.code)
      }
      const version = hash.digest('hex')
      this.emitFile({
        type: 'asset', fileName: 'sw.js',
        source: 'const cacheName = "break-squelch-first-contact-' + version + '";\n' +
          'const files = ' + JSON.stringify(files) + ';\n' + worker,
      })
    },
  }],
})
