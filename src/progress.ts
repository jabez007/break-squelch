import { openDB } from 'idb'
import { shallowRef, ref } from 'vue'
import { newGame, type Game } from './game.ts'
import { decode, encode, NewerSaveError } from './save.ts'

export function useProgress() {
  const game = shallowRef(newGame())
  const ready = ref(false)
  const status = ref('Loading progress')
  const warning = ref('')
  let previous: string | undefined
  let backup: string | undefined
  let saving = false
  let mode: 'writable' | 'unreadable' | 'protected' = 'writable'

  function protect(message: string) {
    mode = 'protected'
    warning.value = message
  }

  const database = Promise.resolve().then(() => openDB('break-squelch-first-contact', 1, {
    upgrade(db) { db.createObjectStore('saves') },
    blocking(_current, _next, event) {
      protect('Another tab is upgrading local storage. Export any unsaved progress. Reload to resume saving.')
      const db = event.target as IDBDatabase
      db.close()
    },
  }))

  async function readCheckpoint() {
    if (previous === undefined) return
    for (const raw of [previous, backup]) {
      if (raw === undefined) continue
      try {
        const loaded = await decode(raw)
        if (mode === 'protected') return
        game.value = loaded
        backup = raw
        if (raw !== previous) warning.value = 'Damaged save. Restored the previous checkpoint.'
        return
      } catch (error) {
        if (error instanceof NewerSaveError) throw error
      }
    }
    if (mode === 'protected') return
    backup = undefined
    mode = 'unreadable'
    warning.value = 'Local progress is unreadable. In Settings, restart the mission or import a save to resume saving.'
  }

  async function restore() {
    try {
      const db = await database
      const tx = db.transaction('saves')
      previous = await tx.store.get('current')
      backup = await tx.store.get('backup')
      await readCheckpoint()
      status.value = previous ? 'Saved locally' : 'Autosave on'
    } catch (error) {
      protect(error instanceof NewerSaveError
        ? 'A newer version of Break-Squelch saved this mission. Update the game to resume. Your save is untouched.'
        : 'Cannot load local storage. Export progress before leaving.')
    } finally {
      ready.value = true
    }
  }

  async function store(snapshot: Game) {
    const raw = await encode(snapshot)
    const db = await database
    if (mode !== 'writable') return
    // Compare inside the write transaction so another tab cannot overwrite a newer save.
    const tx = db.transaction('saves', 'readwrite')
    if (await tx.store.get('current') !== previous) {
      protect('Another tab saved first. Reload to use that save or export this session.')
      return
    }
    const writes = [tx.store.put(raw, 'current'), tx.done]
    if (backup) writes.push(tx.store.put(backup, 'backup'))
    await Promise.all(writes)
    previous = backup = raw
  }

  // Only the latest state waits behind the active transaction.
  async function flush() {
    saving = true
    while (mode === 'writable') {
      const snapshot = game.value
      let problem = ''
      try {
        await store(snapshot)
      } catch {
        problem = 'Autosave failed. Export your progress before leaving.'
      }
      if (snapshot !== game.value) continue
      if (mode !== 'writable') break
      warning.value = problem
      if (!problem) status.value = 'Saved locally'
      break
    }
    saving = false
  }

  function replace(next: Game) {
    if (next === game.value || !ready.value) return
    game.value = next
    if (mode !== 'writable') return
    status.value = 'Saving…'
    if (!saving) void flush()
  }

  function replaceConfirmed(next: Game) {
    if (mode === 'unreadable') mode = 'writable'
    replace(next)
  }

  void restore()
  return { game, ready, status, warning, replace, replaceConfirmed }
}
