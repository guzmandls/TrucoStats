import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import type { Team } from './counterLogic'
import { ScoreMarks } from './ScoreMarks'
import { sheetLayout, slotPosition } from './sheetLayout'
import type { ScoreDrag } from './useScoreGestures'
import { type CounterController } from './useCounter'
import styles from './Counter.module.css'

export interface CounterGestures {
  bind: (team: Team) => HTMLAttributes<HTMLElement>
  pressedTeam: Team | null
  repeating: boolean
  drag: ScoreDrag | null
}

interface CounterProps {
  // Solo se usan el objetivo, si empezó y los puntos: así también sirve para
  // mirar una partida en vivo desde otro celular (sin gestos).
  counter: Pick<CounterController, 'target' | 'started' | 'points'>
  // Gestos para anotar: solo los recibe quien puede cambiar el marcador.
  gestures?: CounterGestures
  // Texto breve sobre la hoja vacía (cómo se anota).
  hint?: ReactNode
}

const TEAMS: Team[] = ['nos', 'ellos']
const TEAM_LABELS: Record<Team, string> = { nos: 'Nosotros', ellos: 'Ellos' }

export function Counter({ counter, gestures, hint }: CounterProps) {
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
  const layout = sheetLayout(
    counter.target,
    size.height || 600,
    (size.width || 390) / 2,
  )
  const row = layout.block / 3
  const halfwayTop =
    layout.columns === 1 && layout.half > 0
      ? slotPosition(layout, layout.half).top
      : null

  return (
    <div
      className={styles.sheet}
      ref={sheetRef}
      style={{ '--row-height': `${row}px` } as CSSProperties}
      data-columns={layout.columns}
    >
      {TEAMS.map((team) => {
        const pressed = gestures?.pressedTeam === team
        const drag = gestures?.drag?.team === team ? gestures.drag : null
        return (
          <div
            key={team}
            className={[
              styles.half,
              gestures ? styles.interactive : '',
              pressed ? styles.pressed : '',
              pressed && gestures?.repeating ? styles.repeating : '',
            ].join(' ')}
            data-testid={`zone-${team}`}
            aria-label={gestures ? `Hoja de ${TEAM_LABELS[team]}` : undefined}
            {...gestures?.bind(team)}
          >
            {layout.columns === 2 && <span className={styles.splitLine} />}
            <ScoreMarks points={counter.points(team)} layout={layout} />
            {drag && (
              <span
                className={styles.dragHint}
                style={{
                  opacity: drag.progress,
                  transform: `translateY(${drag.progress * 12}px)`,
                }}
                aria-hidden="true"
              >
                −1
              </span>
            )}
          </div>
        )
      })}

      {halfwayTop !== null && (
        <div
          className={styles.halfLine}
          style={{ top: halfwayTop }}
          aria-hidden="true"
        >
          {/* La línea de la mitad separa las malas de las buenas. */}
          <span className={styles.halfLabel} data-side="malas">
            Malas
          </span>
          <span className={styles.halfLabel} data-side="buenas">
            Buenas
          </span>
        </div>
      )}

      {hint && !counter.started && <p className={styles.hint}>{hint}</p>}
    </div>
  )
}
