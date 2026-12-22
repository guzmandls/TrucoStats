import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react'
import type { Team } from './counterLogic'
import { ScoreMarks } from './ScoreMarks'
import {
  maxOffset,
  phaseOf,
  phaseOffset,
  halfLinePosition,
  sheetLayout,
  type Phase,
  type SheetLayout,
} from './sheetLayout'
import { type CounterController } from './useCounter'
import styles from './Counter.module.css'

export interface CounterGestures {
  bind: (team: Team) => HTMLAttributes<HTMLElement>
  pressedTeam: Team | null
  repeating: boolean
}

interface CounterProps {
  // Solo se usan el objetivo, si empezó y los puntos: así también sirve para
  // mirar una partida en vivo desde otro celular (sin gestos).
  counter: Pick<CounterController, 'target' | 'started' | 'points'>
  // Gestos para anotar: solo los recibe quien puede cambiar el marcador.
  gestures?: CounterGestures
}

const TEAMS: Team[] = ['nos', 'ellos']
const TEAM_LABELS: Record<Team, string> = { nos: 'Nosotros', ellos: 'Ellos' }

// Lo que la persona corrió a mano en cada mitad. Vale mientras ese equipo no
// anote (ni cambie de parte) y la hoja tenga el mismo tamaño; si cambia algo, la
// mitad vuelve sola a su lugar natural.
interface ManualOffset {
  offset: number
  points: number
  block: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function Counter({ counter, gestures }: CounterProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [manual, setManual] = useState<Partial<Record<Team, ManualOffset>>>({})
  // El arrastre sobre la línea del medio: dónde empezó y desde qué posiciones.
  const scroll = useRef<{
    pointerId: number
    startY: number
    from: Record<Team, number>
  } | null>(null)

  useLayoutEffect(() => {
    const element = sheetRef.current
    if (!element) {
      return
    }
    const measure = () =>
      setSize({ width: element.clientWidth, height: element.clientHeight })
    measure()
    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Sin medidas (por ejemplo, en las pruebas) se usa un tamaño razonable.
  const height = size.height || 600
  const layout = sheetLayout(counter.target, height, (size.width || 390) / 2)
  const row = layout.block / 3
  const limit = maxOffset(layout, height)

  const phase = (team: Team) => phaseOf(counter.points(team), counter.target)
  const offsetOf = (team: Team): number => {
    const own = manual[team]
    if (
      own &&
      own.points === counter.points(team) &&
      own.block === layout.block
    ) {
      return clamp(own.offset, 0, limit)
    }
    return clamp(phaseOffset(layout, phase(team)), 0, limit)
  }

  // Corre las dos mitades a la vez. Al soltar, cada una se acomoda a un renglón
  // entero, así los renglones de los dos equipos quedan alineados.
  const moveBoth = (target: Record<Team, number>, snap: boolean) => {
    const next: Partial<Record<Team, ManualOffset>> = {}
    for (const team of TEAMS) {
      let offset = clamp(target[team], 0, limit)
      if (snap && row > 0) {
        offset = clamp(Math.round(offset / row) * row, 0, limit)
      }
      next[team] = {
        offset,
        points: counter.points(team),
        block: layout.block,
      }
    }
    setManual(next)
  }

  const onScrollDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button > 0 || scroll.current) {
      return
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Sin captura (por ejemplo, en pruebas) igual funciona.
    }
    scroll.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      from: { nos: offsetOf('nos'), ellos: offsetOf('ellos') },
    }
  }

  const onScrollMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = scroll.current
    if (!current || current.pointerId !== event.pointerId) {
      return
    }
    const dy = event.clientY - current.startY
    moveBoth(
      { nos: current.from.nos - dy, ellos: current.from.ellos - dy },
      false,
    )
  }

  const onScrollEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = scroll.current
    if (!current || current.pointerId !== event.pointerId) {
      return
    }
    scroll.current = null
    moveBoth({ nos: offsetOf('nos'), ellos: offsetOf('ellos') }, true)
  }

  // Con la rueda del mouse (computadora) también se mueve la hoja.
  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    if (limit <= 0 || event.deltaY === 0) {
      return
    }
    moveBoth(
      {
        nos: offsetOf('nos') + event.deltaY,
        ellos: offsetOf('ellos') + event.deltaY,
      },
      true,
    )
  }

  return (
    <div
      className={styles.sheet}
      ref={sheetRef}
      style={{ '--row-height': `${row}px` } as CSSProperties}
      onWheel={onWheel}
    >
      {TEAMS.map((team) => {
        const pressed = gestures?.pressedTeam === team
        const offset = offsetOf(team)
        return (
          <div
            key={team}
            className={[
              styles.half,
              gestures ? styles.interactive : '',
              pressed ? styles.pressed : '',
              pressed && gestures?.repeating ? styles.repeating : '',
            ].join(' ')}
            style={{ backgroundPositionY: `${-offset}px` }}
            data-testid={`zone-${team}`}
            data-phase={phase(team)}
            data-offset={Math.round(offset)}
            aria-label={gestures ? `Hoja de ${TEAM_LABELS[team]}` : undefined}
            {...gestures?.bind(team)}
          >
            <SheetTrack
              layout={layout}
              offset={offset}
              points={counter.points(team)}
            />
            <PhaseLabel team={team} phase={phase(team)} />
          </div>
        )
      })}

      {/* Deslizar sobre la línea del medio mueve la hoja (sin anotar). */}
      {limit > 0 && (
        <div
          className={styles.scroller}
          data-testid="sheet-scroller"
          aria-hidden="true"
          onPointerDown={onScrollDown}
          onPointerMove={onScrollMove}
          onPointerUp={onScrollEnd}
          onPointerCancel={onScrollEnd}
          onLostPointerCapture={onScrollEnd}
        />
      )}
    </div>
  )
}

// Lo que se mueve dentro de cada mitad: los cuadrados y la línea del medio.
function SheetTrack({
  layout,
  offset,
  points,
}: {
  layout: SheetLayout
  offset: number
  points: number
}) {
  return (
    <div
      className={styles.track}
      style={{ transform: `translateY(${-offset}px)` }}
    >
      <ScoreMarks points={points} layout={layout} />
      {/* La línea de la mitad separa las malas de las buenas. */}
      {layout.half > 0 && (
        <div
          className={styles.halfLine}
          style={{ top: halfLinePosition(layout) }}
          aria-hidden="true"
        />
      )}
    </div>
  )
}

// "Malas" o "Buenas" en la esquina de arriba de la mitad (hacia afuera), en el
// renglón de título: una línea debajo, sobre el renglón, y otra al costado,
// hasta el borde de arriba. Queda fijo aunque la hoja se mueva.
function PhaseLabel({ team, phase }: { team: Team; phase: Phase }) {
  return (
    <span
      className={styles.phase}
      data-team={team}
      data-testid={`phase-${team}`}
    >
      {phase === 'buenas' ? 'Buenas' : 'Malas'}
    </span>
  )
}
