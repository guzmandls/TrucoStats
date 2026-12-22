import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import type { Team } from './counterLogic'
import { ScoreMarks } from './ScoreMarks'
import {
  halfLinePosition,
  phaseOf,
  phaseOffset,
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

export function Counter({ counter, gestures }: CounterProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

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

  const phase = (team: Team) => phaseOf(counter.points(team), counter.target)
  // Con la partida entera en una sola hoja, la línea de la mitad aparece cuando
  // algún equipo pasa a buenas, como en la hoja de papel.
  const showHalfLine =
    !layout.split && layout.half > 0 && TEAMS.some((t) => phase(t) === 'buenas')

  return (
    <div
      className={styles.sheet}
      ref={sheetRef}
      style={{ '--row-height': `${row}px` } as CSSProperties}
    >
      {TEAMS.map((team) => {
        const pressed = gestures?.pressedTeam === team
        const offset = phaseOffset(layout, phase(team))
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

      {showHalfLine && (
        <div
          className={styles.halfLine}
          data-testid="half-line"
          // En el renglón libre entre las malas y las buenas: un renglón
          // debajo del último cuadrado de las malas (que se apoya en el final
          // de las malas), así no queda pegada a él.
          style={{ top: `${halfLinePosition(layout) + row}px` }}
        />
      )}
    </div>
  )
}

// Lo que se mueve dentro de cada mitad: los cuadrados.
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
    </div>
  )
}

// "Malas" o "Buenas" en la esquina de arriba de la mitad (hacia afuera), en el
// renglón de título: una línea debajo, sobre el renglón, y otra al costado,
// hasta el borde de arriba.
function PhaseLabel({ team, phase }: { team: Team; phase: Phase }) {
  return (
    <span
      className={styles.phase}
      data-team={team}
      data-testid={`phase-${team}`}
    >
      <span className={styles.phaseWord}>
        {phase === 'buenas' ? 'Buenas' : 'Malas'}
      </span>
    </span>
  )
}
