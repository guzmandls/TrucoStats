import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  BackIcon,
  CloseIcon,
  GroupPlusIcon,
  HelpIcon,
  PauseIcon,
  PersonIcon,
  PlayIcon,
  ShareIcon,
  UndoIcon,
} from '../../components/Icons'
import {
  Button,
  ConfirmDialog,
  Dialog,
  HeaderIconButton,
  HeaderMenu,
  PageHeader,
  Stepper,
  TextInput,
} from '../../components/ui'
import { HoldButton } from '../../components/HoldButton'
import { isRegistered, useSession } from '../../lib/session'
import { Counter } from './Counter'
import { PhaseTag } from './PhaseTag'
import { phaseOf } from './sheetLayout'
import type { Team } from './counterLogic'
import {
  useScoreGestures,
  type ScoreDrag,
  type ScoreRun,
} from './useScoreGestures'
import { ShareLiveDialog } from './ShareLiveDialog'
import { useLiveBroadcast } from './useLiveBroadcast'
import { quickContext, type GameContext } from './gameContext'
import { formatClock } from './gameTimer'
import {
  DEFAULT_TARGET,
  MAX_TARGET,
  TARGET_STEP,
  useCounter,
  type CounterController,
} from './useCounter'
import styles from './CounterScreen.module.css'

// Id secreto para mirar la partida compartida: difícil de adivinar, porque es
// lo único que da acceso.
function newShareId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  )
}

const TEAM_LABELS: Record<'nos' | 'ellos', string> = {
  nos: 'Nosotros',
  ellos: 'Ellos',
}

interface CounterLocationState {
  gameContext?: GameContext
  target?: number
}

export function CounterScreen() {
  const location = useLocation()
  const navigate = useNavigate()
  const nav = location.state as CounterLocationState | null
  const initialContext = useMemo(
    () => nav?.gameContext ?? quickContext(),
    [nav],
  )
  const counter = useCounter(nav?.target ?? DEFAULT_TARGET, initialContext)
  const live = useLiveBroadcast(counter)
  const [canceling, setCanceling] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [showingHelp, setShowingHelp] = useState(false)
  const [choosingTarget, setChoosingTarget] = useState(false)
  const session = useSession()
  const canShare = isRegistered(session)
  const inGroup = counter.context.type === 'group' && !!counter.context.groupId
  const groupHome = inGroup ? `/grupo/${counter.context.groupId}` : '/'
  // Compartir en vivo es solo para la partida rápida y con cuenta: sin cuenta
  // la opción no aparece.
  const canShareLive = counter.context.type === 'quick' && canShare

  const openShare = () => {
    if (!counter.context.shareId) {
      counter.share(newShareId())
    }
    setSharing(true)
  }

  const winner = counter.winner
  // Los gestos sobre la hoja se cortan con cualquier diálogo abierto.
  const dialogOpen =
    counter.awaitingConfirmation ||
    canceling ||
    sharing ||
    showingHelp ||
    choosingTarget
  const gestures = useScoreGestures(
    {
      add: counter.startIncrement,
      endAdd: counter.finishIncrement,
      remove: counter.removePoint,
      canAdd: (team) =>
        !counter.hasReached(team) && !counter.awaitingConfirmation,
      canRemove: (team) => counter.points(team) > 0,
    },
    !dialogOpen,
  )

  const handleBack = () => {
    if (
      typeof window.history.state?.idx === 'number' &&
      window.history.state.idx > 0
    ) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <div className={styles.screen}>
      <PageHeader
        center={<TimerButton counter={counter} />}
        leading={
          <HeaderIconButton label="Volver" onClick={handleBack}>
            <BackIcon />
          </HeaderIconButton>
        }
        trailing={
          <HeaderMenu
            label="Menú"
            items={[
              ...(counter.started
                ? [
                    {
                      label: 'Cancelar partida',
                      icon: <CloseIcon />,
                      onClick: () => setCanceling(true),
                    },
                  ]
                : []),
              ...(canShareLive
                ? [
                    {
                      label: 'Compartir en vivo',
                      icon: <ShareIcon />,
                      onClick: openShare,
                    },
                  ]
                : []),
              {
                label: 'Crear grupo',
                to: '/crear-grupo',
                icon: <GroupPlusIcon />,
              },
              { label: 'Ver perfil', to: '/perfil', icon: <PersonIcon /> },
              {
                label: 'Instrucciones de uso',
                icon: <HelpIcon />,
                onClick: () => setShowingHelp(true),
              },
            ]}
            extra={<TargetRow counter={counter} />}
          />
        }
      />

      <Scoreboard
        counter={counter}
        run={gestures.run}
        drag={gestures.drag}
        onTarget={() => setChoosingTarget(true)}
      />

      <Counter counter={counter} gestures={gestures} />

      {counter.awaitingConfirmation && winner && (
        <ConfirmDialog
          title={`¿El equipo ganador es “${TEAM_LABELS[winner]}”?`}
          onConfirm={() => {
            live.end('finished')
            counter.confirm()
            navigate(groupHome)
          }}
          onCancel={counter.decline}
        />
      )}

      {canceling && (
        <Dialog
          title="¿Cancelar la partida?"
          onClose={() => setCanceling(false)}
          closeButton
        >
          <p>
            {inGroup
              ? 'Quedará cancelada en el historial.'
              : 'Se borrará el marcador.'}
          </p>
          {inGroup && (
            <TextInput
              aria-label="Motivo (opcional)"
              autoComplete="off"
              placeholder="Motivo (opcional)"
              value={reason}
              maxLength={200}
              onChange={(event) => setReason(event.target.value)}
            />
          )}
          <Button
            disabled={busy}
            onClick={() => {
              setBusy(true)
              live.end('canceled', reason.trim())
              void counter.cancelGame(reason).then(() => navigate(groupHome))
            }}
          >
            Cancelar partida
          </Button>
          <Button variant="secondary" onClick={() => setCanceling(false)}>
            Seguir jugando
          </Button>
        </Dialog>
      )}

      {showingHelp && <GesturesHelp onClose={() => setShowingHelp(false)} />}

      {choosingTarget && (
        <Dialog
          title="Puntuación máxima"
          onClose={() => setChoosingTarget(false)}
          closeButton
        >
          <div className={styles.targetDialog}>
            <Stepper
              value={counter.target}
              min={counter.minTarget}
              max={MAX_TARGET}
              decreaseLabel="Bajar puntuación máxima"
              increaseLabel="Subir puntuación máxima"
              onDecrease={() => counter.setTarget(counter.target - TARGET_STEP)}
              onIncrease={() => counter.setTarget(counter.target + TARGET_STEP)}
            />
          </div>
          <Button onClick={() => setChoosingTarget(false)}>Listo</Button>
        </Dialog>
      )}

      {sharing && canShareLive && counter.context.shareId && (
        <ShareLiveDialog
          shareId={counter.context.shareId}
          onClose={() => setSharing(false)}
        />
      )}

      <BottomBar counter={counter} locked={counter.awaitingConfirmation} />
    </div>
  )
}

function TimerButton({ counter }: { counter: CounterController }) {
  return (
    <button
      type="button"
      className={styles.timer}
      onClick={counter.togglePause}
      aria-label={counter.paused ? 'Reanudar partida' : 'Pausar partida'}
      aria-pressed={counter.paused}
    >
      {counter.paused ? <PlayIcon size={22} /> : <PauseIcon size={22} />}
      <span className={styles.timerValue} data-testid="timer-value">
        {formatClock(counter.elapsed)}
      </span>
    </button>
  )
}

function TargetRow({ counter }: { counter: CounterController }) {
  return (
    <div className={styles.targetRow}>
      <span className={styles.targetLabel}>Puntuación máxima</span>
      <div className={styles.targetControls}>
        <button
          type="button"
          className={styles.targetStep}
          onClick={() => counter.setTarget(counter.target - TARGET_STEP)}
          disabled={counter.target <= counter.minTarget}
          aria-label="Bajar puntuación máxima"
        >
          −
        </button>
        <span className={styles.targetValue} data-testid="objective-value">
          {counter.target}
        </span>
        <button
          type="button"
          className={styles.targetStep}
          onClick={() => counter.setTarget(counter.target + TARGET_STEP)}
          disabled={counter.target >= MAX_TARGET}
          aria-label="Subir puntuación máxima"
        >
          +
        </button>
      </div>
    </div>
  )
}

// El tanteador: el nombre y los puntos de cada equipo, con el objetivo en el
// medio. Al anotar aparece un momento cuánto se sumó o restó ("+3"), para no
// tener que hacer la cuenta mientras se mantiene apretado.
function Scoreboard({
  counter,
  run,
  drag,
  onTarget,
}: {
  counter: CounterController
  // Tocar el objetivo abre el cambio de puntuación máxima.
  onTarget: () => void
  run: ScoreRun | null
  // Mientras se desliza, el +1 o el −1 aparece junto al puntaje, cada vez más
  // firme hasta que cuenta.
  drag: ScoreDrag | null
}) {
  return (
    <div className={styles.scoreboard}>
      {(['nos', 'ellos'] as Team[]).map((team) => (
        <div key={team} className={styles.teamHead}>
          <h2 className={styles.name}>{TEAM_LABELS[team]}</h2>
          <span className={styles.scoreLine}>
            <span
              key={`score-${counter.points(team)}`}
              className={styles.score}
              data-testid={`score-${team}`}
            >
              {counter.points(team)}
            </span>
            {drag?.team === team ? (
              <span
                className={styles.run}
                style={{ opacity: 0.25 + drag.progress * 0.75 }}
                aria-hidden="true"
                data-testid={`drag-${team}`}
              >
                {drag.step > 0 ? '+1' : '−1'}
              </span>
            ) : (
              run?.team === team && (
                <span
                  key={`run-${run.tick}`}
                  className={styles.run}
                  aria-live="polite"
                  data-testid={`run-${team}`}
                >
                  {run.delta > 0 ? `+${run.delta}` : `−${-run.delta}`}
                </span>
              )
            )}
          </span>
          <PhaseTag
            team={team}
            phase={phaseOf(counter.points(team), counter.target)}
          />
        </div>
      ))}
      <button
        type="button"
        className={styles.target}
        onClick={onTarget}
        aria-label={`Partida a ${counter.target}. Cambiar puntuación máxima`}
      >
        <span className={styles.targetCaption}>a</span>
        {counter.target}
      </button>
    </div>
  )
}

// Instrucciones de uso: los gestos y los botones, en una tabla breve.
function GesturesHelp({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Instrucciones de uso" onClose={onClose} closeButton>
      <dl className={styles.gestures}>
        <dt>Tocar una mitad</dt>
        <dd>Suma un punto a ese equipo.</dd>
        <dt>Deslizar hacia arriba</dt>
        <dd>También suma un punto.</dd>
        <dt>Mantener apretado</dt>
        <dd>Suma de a uno, cada vez más rápido, hasta soltar.</dd>
        <dt>Deslizar hacia arriba y mantener</dt>
        <dd>Igual que mantener apretado.</dd>
        <dt>Deslizar hacia abajo</dt>
        <dd>Resta un punto.</dd>
        <dt>Deslizar hacia abajo y mantener</dt>
        <dd>Resta de a uno hasta soltar.</dd>
        <dt>Deslizar sobre la línea del medio</dt>
        <dd>
          Mueve la hoja hacia arriba o hacia abajo, sin anotar. Al pasar a
          buenas, la hoja de ese equipo arranca de nuevo desde arriba.
        </dd>
        <dt>Tocar «a 30»</dt>
        <dd>Cambia la puntuación máxima.</dd>
        <dt>N y E</dt>
        <dd>Suman a Nosotros y a Ellos; también se pueden mantener.</dd>
        <dt>
          <UndoIcon size={20} /> Deshacer
        </dt>
        <dd>Quita la última jugada entera de ese equipo.</dd>
      </dl>
      <Button onClick={onClose}>Entendido</Button>
    </Dialog>
  )
}

interface BottomBarProps {
  counter: ReturnType<typeof useCounter>
  locked: boolean
}

// Botones para anotar sin gestos: N y E (se pueden mantener apretados) en el
// centro y, a los costados, deshacer la última jugada de cada equipo.
function BottomBar({ counter, locked }: BottomBarProps) {
  return (
    <footer className={styles.bottomBar}>
      <UndoButton counter={counter} team="nos" />
      <div className={styles.pill}>
        {(['nos', 'ellos'] as Team[]).map((team) => (
          <HoldButton
            key={team}
            className={styles.pillButton}
            ariaLabel={`Sumar a ${TEAM_LABELS[team]}`}
            onStart={() => counter.startIncrement(team)}
            onEnd={counter.finishIncrement}
            disabled={counter.hasReached(team) || locked}
          >
            {team === 'nos' ? 'N' : 'E'}
          </HoldButton>
        ))}
      </div>
      <UndoButton counter={counter} team="ellos" />
    </footer>
  )
}

function UndoButton({
  counter,
  team,
}: {
  counter: ReturnType<typeof useCounter>
  team: Team
}) {
  return (
    <HoldButton
      className={styles.undo}
      ariaLabel={`Deshacer jugada de ${TEAM_LABELS[team]}`}
      onStart={() => counter.undoTeam(team)}
      onEnd={() => undefined}
      disabled={!counter.canUndo(team)}
    >
      <UndoIcon size={22} />
    </HoldButton>
  )
}
