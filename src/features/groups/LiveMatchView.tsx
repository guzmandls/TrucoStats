import { useEffect, useState, type ReactNode } from 'react'
import { BackIcon, PauseIcon } from '../../components/Icons'
import {
  Button,
  Dialog,
  EmptyNote,
  HeaderIconButton,
  PageHeader,
} from '../../components/ui'
import { Counter } from '../counter/Counter'
import { PhaseTag } from '../counter/PhaseTag'
import { phaseOf } from '../counter/sheetLayout'
import { AWAY_LIMIT_MS, formatClock } from '../counter/gameTimer'
import counterStyles from '../counter/CounterScreen.module.css'
import { participantNames } from '../matches/format'
import type { LiveMatch } from './liveApi'
import styles from './LiveMatchScreen.module.css'

// Equipo que ganó una partida terminada (el que llegó al objetivo al terminar).
function winnerOf(live: LiveMatch): 'nos' | 'ellos' | null {
  if (live.state.winner) {
    return live.state.winner
  }
  const { nos, ellos } = live.state.scores
  return nos === ellos ? null : nos > ellos ? 'nos' : 'ellos'
}

interface LiveMatchViewProps {
  // La partida, o null si no está (terminó hace rato o no existe).
  live: LiveMatch | null
  // Si ya llegó la primera respuesta del servidor.
  loaded: boolean
  // Cuándo (ms) llegó la última respuesta.
  receivedAt: number
  onBack: () => void
  // Qué se muestra cuando la partida no está (mensaje y forma de volver).
  missing: ReactNode
  // Texto del botón del aviso de final, que vuelve atrás.
  finishedAction: string
  canceledAction: string
  // Qué se dice de una partida cancelada sin motivo.
  canceledNote: string
}

// Mirar desde otro celular una partida que se está contando: los mismos puntos
// y el mismo dibujo que ve quien cuenta, sin poder tocar nada.
export function LiveMatchView({
  live,
  loaded,
  receivedAt,
  onBack,
  missing,
  finishedAction,
  canceledAction,
  canceledNote,
}: LiveMatchViewProps) {
  const [now, setNow] = useState(() => Date.now())
  // Para poder cerrar el cartel de final y seguir viendo el marcador.
  const [noticeClosed, setNoticeClosed] = useState(false)

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  const nos = live?.state.scores.nos ?? 0
  const ellos = live?.state.scores.ellos ?? 0

  const header = (center?: ReactNode) => (
    <PageHeader
      title={center ? undefined : 'En vivo'}
      center={center}
      leading={
        <HeaderIconButton label="Volver" onClick={onBack}>
          <BackIcon />
        </HeaderIconButton>
      }
    />
  )

  if (!loaded) {
    return (
      <div className={counterStyles.screen}>
        {header()}
        <EmptyNote>Buscando la partida…</EmptyNote>
      </div>
    )
  }

  if (!live) {
    return (
      <div className={counterStyles.screen}>
        {header()}
        {missing}
      </div>
    )
  }

  const { state } = live
  const ended = live.status !== 'live'
  // Si el contador se cerró, el servidor deja de recibir novedades; igual que el
  // cronómetro del contador, pasado un minuto sin novedades la partida figura
  // pausada (y el tiempo se detiene ahí).
  const silentSeconds =
    live.ageSeconds + Math.max(0, Math.floor((now - receivedAt) / 1000))
  const away = !ended && !state.paused && silentSeconds > AWAY_LIMIT_MS / 1000
  const paused = state.paused || away
  const elapsed =
    state.elapsedSeconds +
    (state.paused || ended ? 0 : Math.min(silentSeconds, AWAY_LIMIT_MS / 1000))
  const teamName = (side: 'nos' | 'ellos') =>
    participantNames(state.teams[side]) ??
    (side === 'nos' ? 'Nosotros' : 'Ellos')

  return (
    <div className={counterStyles.screen}>
      {header(
        <span className={styles.clock}>
          {paused && !ended && <PauseIcon size={20} />}
          <span data-testid="live-timer">{formatClock(elapsed)}</span>
        </span>,
      )}

      <div className={counterStyles.scoreboard}>
        {(['nos', 'ellos'] as const).map((side) => (
          <div key={side} className={counterStyles.teamHead}>
            <h2 className={counterStyles.name}>{teamName(side)}</h2>
            <span className={counterStyles.scoreLine}>
              <span
                key={`score-${state.scores[side]}`}
                className={counterStyles.score}
                data-testid={`live-score-${side}`}
              >
                {state.scores[side]}
              </span>
            </span>
            <PhaseTag
              team={side}
              phase={phaseOf(state.scores[side], state.target)}
            />
          </div>
        ))}
        <span
          className={counterStyles.target}
          aria-label={`Partida a ${state.target}`}
        >
          <span className={counterStyles.targetCaption}>a</span>
          {state.target}
        </span>
      </div>

      <Counter
        counter={{
          target: state.target,
          started: nos + ellos > 0,
          points: (side) => state.scores[side],
        }}
      />

      <footer className={styles.status} role="status">
        {live.status === 'canceled'
          ? 'Partida cancelada'
          : live.status === 'finished'
            ? `Terminó${winnerOf(live) ? ` · Ganó ${teamName(winnerOf(live)!)}` : ''}`
            : state.winner
              ? `Ganó ${teamName(state.winner)}`
              : paused
                ? 'Partida pausada'
                : `Mirando en vivo · a ${state.target}`}
      </footer>

      {ended && !noticeClosed && (
        <Dialog
          title={
            live.status === 'canceled'
              ? 'La partida fue cancelada'
              : 'La partida terminó'
          }
          onClose={() => setNoticeClosed(true)}
          closeButton
        >
          <p>
            {live.status === 'canceled'
              ? live.reason
                ? `Motivo: ${live.reason}`
                : canceledNote
              : `${winnerOf(live) ? `Ganó ${teamName(winnerOf(live)!)}` : 'Terminó'}, ${nos} a ${ellos}.`}
          </p>
          <Button onClick={onBack}>
            {live.status === 'canceled' ? canceledAction : finishedAction}
          </Button>
        </Dialog>
      )}
    </div>
  )
}
