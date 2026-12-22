import type { Phase } from './sheetLayout'
import styles from './CounterScreen.module.css'

// En qué parte de la partida va un equipo: "Malas" o "Buenas", las dos a la
// vista y la actual resaltada. Va en el marcador, así se ve siempre, aunque la
// hoja esté corrida.
export function PhaseTag({ phase, team }: { phase: Phase; team: string }) {
  return (
    <span
      className={styles.phase}
      data-testid={`phase-${team}`}
      aria-label={phase === 'buenas' ? 'En buenas' : 'En malas'}
    >
      <span className={styles.phaseItem} data-on={phase === 'malas'}>
        Malas
      </span>
      <span className={styles.phaseItem} data-on={phase === 'buenas'}>
        Buenas
      </span>
    </span>
  )
}
