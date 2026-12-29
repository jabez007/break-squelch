import { ref } from 'vue'

export function useOffline() {
  const offline = ref('Preparing offline play')
  async function install() {
    offline.value = 'Preparing offline play'
    try {
      const registration = await navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
      const worker = registration.active || registration.installing || registration.waiting
      if (!worker) throw Error('No worker')
      if (worker.state !== 'activated') {
        await new Promise<void>((resolve, reject) => {
          worker.addEventListener('statechange', () => {
            if (worker.state === 'activated') resolve()
            if (worker.state === 'redundant') reject()
          })
        })
      }
      const channel = new MessageChannel()
      channel.port1.onmessage = event => {
        offline.value = event.data ? 'Offline ready' : 'Retry offline download'
        channel.port1.close()
      }
      worker.postMessage('check', [channel.port2])
    } catch {
      offline.value = 'Retry offline download'
    }
  }
  if (import.meta.env.PROD && 'serviceWorker' in navigator) void install()
  else offline.value = 'Online only'
  return { offline, install }
}
