import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { Team } from './counterLogic'
import { HOLD_DELAY, REPEAT_START, nextInterval } from '../../lib/holdRepeat'

// Gestos para anotar sobre la hoja del contador. Cada mitad de la hoja es una
// zona táctil de su equipo:
//
// - Tocar: suma 1.
// - Mantener apretado: suma de a uno, cada vez más rápido (una sola jugada).
// - Deslizar hacia arriba: suma 1, y si el dedo queda apoyado, sigue sumando
//   como al mantener apretado (todo es una sola jugada).
// - Deslizar hacia abajo: resta 1.
// - Deslizar hacia abajo y dejar el dedo apoyado: resta de a uno, cada vez más
//   rápido.
//
// Es una máquina de estados sobre Pointer Events (sirve igual para el dedo, el
// mouse y el lápiz):
//
//   idle ──down──▶ pressed ──up (sin moverse)──────────────▶ suma 1
//                    │ ──quieto HOLD_DELAY──▶ adding ──up──▶ fin de la jugada
//                    │ ──sube SWIPE_DISTANCE──▶ added (suma 1)
//                    │                            └──quieto──▶ adding
//                    │ ──baja SWIPE_DISTANCE──▶ removed (resta 1)
//                    │                            └──quieto──▶ removing
//                    └ ──se mueve a un costado──▶ canceled
//
// Para no sumar antes de saber si es un deslizamiento, el toque suma recién al
// levantar el dedo. El equipo se fija al apoyar el dedo: si después cruza la
// línea del medio, sigue siendo el mismo. Mientras hay un dedo trabajando, los
// demás se ignoran (un segundo dedo apoyado sin querer no anota nada). Al
// perder el foco, ocultarse la app, abrirse un diálogo (enabled pasa a false) o
// desmontarse, todo se corta y no quedan temporizadores andando.

// Cuánto se puede mover el dedo sin dejar de ser un toque (temblor normal).
export const TAP_SLOP = 10
// Cuánto hay que subir o bajar el dedo para que cuente como deslizamiento:
// corto, para hacerlo con el pulgar sin recorrer la pantalla.
export const SWIPE_DISTANCE = 32
// El deslizamiento tiene que ser claramente vertical (no en diagonal).
const SWIPE_DIRECTION_RATIO = 1.5
// Cuánto queda a la vista el indicador "+3" después de la última anotación.
export const RUN_LINGER = 1100

export interface ScoreGestureActions {
  // Suma un punto a la jugada en curso del equipo (la abre si no hay).
  add: (team: Team) => void
  // Cierra la jugada en curso.
  endAdd: () => void
  // Resta un punto (corrección individual).
  remove: (team: Team) => void
  canAdd: (team: Team) => boolean
  canRemove: (team: Team) => boolean
}

// Lo que se acaba de anotar, para mostrarlo un momento ("+3", "−1").
export interface ScoreRun {
  team: Team
  delta: number
  // Cambia con cada anotación (sirve de key para animar).
  tick: number
}

export interface ScoreDrag {
  team: Team
  // +1 al deslizar hacia arriba, −1 hacia abajo.
  step: 1 | -1
  // De 0 a 1: cuánto falta para que el deslizamiento cuente.
  progress: number
}

type Phase =
  'idle' | 'pressed' | 'added' | 'adding' | 'removed' | 'removing' | 'canceled'

interface Gesture {
  phase: Phase
  pointerId: number
  team: Team
  startX: number
  startY: number
  moved: boolean
  element: Element | null
}

function buzz(pattern: number | number[]) {
  // Vibración muy breve donde el navegador la permite (Android). En el iPhone
  // no existe y no pasa nada.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern)
    } catch {
      // Algunos navegadores la bloquean sin interacción previa: se ignora.
    }
  }
}

export function useScoreGestures(
  actions: ScoreGestureActions,
  enabled: boolean,
) {
  const actionsRef = useRef(actions)
  useEffect(() => {
    actionsRef.current = actions
  })

  const gesture = useRef<Gesture | null>(null)
  const holdTimer = useRef<number | null>(null)
  const repeatTimer = useRef<number | null>(null)
  const runTimer = useRef<number | null>(null)
  const interval = useRef(REPEAT_START)
  const [pressedTeam, setPressedTeam] = useState<Team | null>(null)
  const [drag, setDrag] = useState<ScoreDrag | null>(null)
  const [run, setRun] = useState<ScoreRun | null>(null)
  const [repeating, setRepeating] = useState(false)

  const clearTimers = useCallback(() => {
    for (const timer of [holdTimer, repeatTimer]) {
      if (timer.current !== null) {
        window.clearTimeout(timer.current)
        timer.current = null
      }
    }
  }, [])

  // Anota lo hecho en el indicador: suma si sigue en la misma dirección y el
  // mismo equipo; si no, empieza de nuevo.
  const record = useCallback((team: Team, step: 1 | -1) => {
    setRun((previous) => {
      const same =
        previous !== null &&
        previous.team === team &&
        Math.sign(previous.delta) === step
      return {
        team,
        delta: same ? previous.delta + step : step,
        tick: (previous?.tick ?? 0) + 1,
      }
    })
    if (runTimer.current !== null) {
      window.clearTimeout(runTimer.current)
    }
    runTimer.current = window.setTimeout(() => {
      runTimer.current = null
      setRun(null)
    }, RUN_LINGER)
  }, [])

  const addOne = useCallback(
    (team: Team): boolean => {
      if (!actionsRef.current.canAdd(team)) {
        return false
      }
      actionsRef.current.add(team)
      record(team, 1)
      return true
    },
    [record],
  )

  const removeOne = useCallback(
    (team: Team): boolean => {
      if (!actionsRef.current.canRemove(team)) {
        return false
      }
      actionsRef.current.remove(team)
      record(team, -1)
      return true
    },
    [record],
  )

  // Repite una acción con pausas cada vez más cortas, hasta que no se pueda
  // más (llegó al objetivo o a 0) o se suelte el dedo.
  const repeat = useCallback((step: () => boolean) => {
    const tick = () => {
      if (!step()) {
        // Tope alcanzado: una vibración un poco más larga y se deja de repetir
        // (el dedo puede seguir apoyado sin efecto).
        buzz(18)
        repeatTimer.current = null
        setRepeating(false)
        return
      }
      interval.current = nextInterval(interval.current)
      repeatTimer.current = window.setTimeout(tick, interval.current)
    }
    interval.current = REPEAT_START
    setRepeating(true)
    tick()
  }, [])

  // Termina el gesto en curso. Si estaba sumando, cierra la jugada.
  const finish = useCallback(() => {
    const current = gesture.current
    clearTimers()
    gesture.current = null
    setPressedTeam(null)
    setDrag(null)
    setRepeating(false)
    if (current?.phase === 'adding' || current?.phase === 'added') {
      actionsRef.current.endAdd()
    }
    if (
      current?.element &&
      current.element.hasPointerCapture?.(current.pointerId)
    ) {
      try {
        current.element.releasePointerCapture(current.pointerId)
      } catch {
        // Ya estaba liberado.
      }
    }
  }, [clearTimers])

  const onPointerDown = useCallback(
    (team: Team, event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || event.button > 0) {
        return
      }
      // Un segundo dedo mientras el primero trabaja: se ignora.
      if (gesture.current !== null) {
        return
      }
      const element = event.currentTarget
      try {
        element.setPointerCapture(event.pointerId)
      } catch {
        // Sin captura (por ejemplo, en pruebas) igual funciona.
      }
      gesture.current = {
        phase: 'pressed',
        pointerId: event.pointerId,
        team,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
        element,
      }
      setPressedTeam(team)
      holdTimer.current = window.setTimeout(() => {
        holdTimer.current = null
        const current = gesture.current
        if (current?.phase !== 'pressed' || current.moved) {
          return
        }
        current.phase = 'adding'
        buzz(8)
        repeat(() => addOne(current.team))
      }, HOLD_DELAY)
    },
    [addOne, enabled, repeat],
  )

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const current = gesture.current
      if (current === null || event.pointerId !== current.pointerId) {
        return
      }
      // Una vez que se reconoció una acción continua (o ya se restó), moverse
      // no cambia nada.
      if (current.phase !== 'pressed') {
        return
      }
      const dx = event.clientX - current.startX
      const dy = event.clientY - current.startY
      const distance = Math.hypot(dx, dy)
      if (distance > TAP_SLOP) {
        current.moved = true
        // Ya no es un toque ni una pulsación: no tiene que empezar a sumar.
        if (holdTimer.current !== null) {
          window.clearTimeout(holdTimer.current)
          holdTimer.current = null
        }
      }
      const vertical = Math.abs(dy) > Math.abs(dx) * SWIPE_DIRECTION_RATIO
      if (current.moved && !vertical && distance > TAP_SLOP * 1.5) {
        // Hacia un costado: movimiento sin intención.
        current.phase = 'canceled'
        setDrag(null)
        return
      }
      const downward = vertical && dy > 0
      const upward = vertical && dy < 0
      if (vertical) {
        setDrag({
          team: current.team,
          step: downward ? -1 : 1,
          progress: Math.min(1, Math.abs(dy) / SWIPE_DISTANCE),
        })
      }
      if (upward && -dy >= SWIPE_DISTANCE) {
        setDrag(null)
        if (!addOne(current.team)) {
          current.phase = 'canceled'
          return
        }
        current.phase = 'added'
        buzz(8)
        // Si el dedo se queda apoyado, sigue sumando en la misma jugada.
        holdTimer.current = window.setTimeout(() => {
          holdTimer.current = null
          if (gesture.current === current && current.phase === 'added') {
            current.phase = 'adding'
            repeat(() => addOne(current.team))
          }
        }, HOLD_DELAY)
        return
      }
      if (downward && dy >= SWIPE_DISTANCE) {
        current.phase = 'removed'
        setDrag(null)
        buzz([6, 30, 6])
        removeOne(current.team)
        // Si el dedo se queda apoyado, sigue restando.
        holdTimer.current = window.setTimeout(() => {
          holdTimer.current = null
          if (gesture.current === current && current.phase === 'removed') {
            current.phase = 'removing'
            repeat(() => removeOne(current.team))
          }
        }, HOLD_DELAY)
      }
    },
    [addOne, removeOne, repeat],
  )

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const current = gesture.current
      if (current === null || event.pointerId !== current.pointerId) {
        return
      }
      if (current.phase === 'pressed' && !current.moved) {
        // Un toque: suma 1 y la jugada termina ahí.
        if (addOne(current.team)) {
          actionsRef.current.endAdd()
        }
      }
      finish()
    },
    [addOne, finish],
  )

  const onPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const current = gesture.current
      if (current === null || event.pointerId !== current.pointerId) {
        return
      }
      finish()
    },
    [finish],
  )

  // Si deja de estar habilitado (se abrió un diálogo, se ganó), se corta.
  useEffect(() => {
    if (!enabled && gesture.current !== null) {
      finish()
    }
  }, [enabled, finish])

  // Perder el foco u ocultar la app corta el gesto: si no, una repetición
  // quedaría andando sin el dedo.
  useEffect(() => {
    const stop = () => {
      if (gesture.current !== null) {
        finish()
      }
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        stop()
      }
    }
    window.addEventListener('blur', stop)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('blur', stop)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [finish])

  useEffect(
    () => () => {
      clearTimers()
      if (runTimer.current !== null) {
        window.clearTimeout(runTimer.current)
      }
      const phase = gesture.current?.phase
      if (phase === 'adding' || phase === 'added') {
        actionsRef.current.endAdd()
      }
      gesture.current = null
    },
    [clearTimers],
  )

  // Propiedades para la zona de cada equipo.
  const bind = useCallback(
    (team: Team) => ({
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) =>
        onPointerDown(team, event),
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture: onPointerCancel,
      // Mantener apretado no abre el menú de copiar/compartir.
      onContextMenu: (event: { preventDefault: () => void }) =>
        event.preventDefault(),
    }),
    [onPointerCancel, onPointerDown, onPointerMove, onPointerUp],
  )

  return { bind, pressedTeam, drag, run, repeating }
}
