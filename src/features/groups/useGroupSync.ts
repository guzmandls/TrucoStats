import { useEffect } from 'react'
import { syncGroup } from './groupsSync'

// Cada cuánto se sincroniza el grupo mientras está abierto.
const SYNC_INTERVAL_MS = 5_000

// Mientras una pantalla del grupo está abierta: envía las partidas pendientes y
// trae lo que cambiaron los demás al abrirla, cada pocos segundos, al volver a
// la app desde otra y cuando vuelve la conexión. Si algo cambió, llama a reload.
export function useGroupSync(id: string | undefined, reload: () => void) {
  useEffect(() => {
    if (!id) {
      return
    }
    const sync = () => {
      void syncGroup(id).then((changed) => {
        if (changed) {
          reload()
        }
      })
    }
    sync()
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        sync()
      }
    }, SYNC_INTERVAL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        sync()
      }
    }
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('online', sync)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [id, reload])
}
