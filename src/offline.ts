import { computed, ref } from 'vue'

export function useOffline() {
  const status = ref('Preparing offline play')
  const updateReady = ref(false)
  let watched: ServiceWorkerRegistration | undefined
  const offline = computed(() => updateReady.value
    ? 'Update ready. Close all Break-Squelch tabs to use it.'
    : status.value)

  function watchUpdates(registration: ServiceWorkerRegistration) {
    if (registration === watched) return
    watched = registration
    function check() {
      updateReady.value = Boolean(registration.active && registration.waiting)
    }
    function watchInstall() {
      registration.installing?.addEventListener('statechange', check)
      check()
    }
    registration.addEventListener('updatefound', watchInstall)
    watchInstall()
  }

  async function install() {
    status.value = 'Preparing offline play'
    try {
      const registration = await navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
      watchUpdates(registration)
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
        status.value = event.data ? 'Offline ready' : 'Retry offline download'
        channel.port1.close()
      }
      worker.postMessage('check', [channel.port2])
    } catch {
      status.value = 'Retry offline download'
    }
  }
  if (import.meta.env.PROD && 'serviceWorker' in navigator) void install()
  else status.value = 'Online only'
  return { offline, install }
}
