import { openDB } from 'idb'
import { shallowRef, ref } from 'vue'
import { newGame, type Game } from './game.ts'
import { decode, encode } from './save.ts'

export function useProgress() {
  const game = shallowRef(newGame())
  const ready = ref(false)
  const status = ref('Loading progress')
  const warning = ref('')
  let previous: string | undefined
  let backup: string | undefined
  let pending = Promise.resolve()
  let blocked = false
  const database = Promise.resolve().then(() => openDB('break-squelch-first-contact', 1, {
    upgrade(db) { db.createObjectStore('saves') },
  }))

  async function restore() {
    try {
      const db = await database
      const tx = db.transaction('saves')
      previous = await tx.store.get('current')
      backup = await tx.store.get('backup')
      if (previous !== undefined) {
        try {
          game.value = await decode(previous)
          backup = previous
        } catch {
          if (backup === undefined) throw Error('Missing backup')
          game.value = await decode(backup)
          warning.value = 'Damaged save. Restored the previous checkpoint.'
        }
      }
      status.value = previous ? 'Saved locally' : 'Autosave on'
    } catch {
      blocked = true
      warning.value = 'Cannot load local storage. Export progress before leaving.'
    } finally {
      ready.value = true
    }
  }

  async function store(snapshot: Game) {
    if (blocked) return
    try {
      const raw = await encode(snapshot)
      const db = await database
      // Compare inside the write transaction so another tab cannot overwrite a newer save.
      const tx = db.transaction('saves', 'readwrite')
      if (await tx.store.get('current') !== previous) {
        blocked = true
        warning.value = 'Another tab saved first. Reload to use that save or export this session.'
        return
      }
      const writes = [tx.store.put(raw, 'current'), tx.done]
      if (backup) writes.push(tx.store.put(backup, 'backup'))
      await Promise.all(writes)
      previous = backup = raw
      if (snapshot === game.value) {
        status.value = 'Saved locally'
        warning.value = ''
      }
    } catch {
      warning.value = 'Autosave failed. Export your progress before leaving.'
    }
  }

  function replace(next: Game) {
    if (next === game.value || !ready.value) return
    game.value = next
    status.value = 'Saving…'
    pending = pending.then(() => store(next))
  }

  void restore()
  return { game, ready, status, warning, replace }
}
