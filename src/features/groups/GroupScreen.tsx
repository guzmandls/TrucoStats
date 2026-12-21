import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ExitIcon,
  BackIcon,
  ChartIcon,
  ChevronRightIcon,
  CloudOffIcon,
  HistoryIcon,
  PeopleIcon,
  SearchIcon,
  ShareIcon,
} from '../../components/Icons'
import {
  ButtonLink,
  Button,
  ConfirmDialog,
  Dialog,
  HeaderIconButton,
  HeaderMenu,
  Notice,
  PageHeader,
  Screen,
  ScreenContent,
  ScreenFooter,
} from '../../components/ui'
import {
  contextOf,
  gameScore,
  groupSlot,
  hasMoves,
  loadGame,
  type PersistedGame,
} from '../counter/gameStorage'
import { participantNames } from '../matches/format'
import { ApiError } from '../../lib/api'
import { getToken, isRegistered, useSession } from '../../lib/session'
import { fetchGroupByCode, leaveRemoteGroup, registerGroup } from './groupsApi'
import { RenameGroupDialog } from './RenameGroupDialog'
import { ClaimMemberDialog } from './ClaimMemberDialog'
import { isGroupAdmin } from './groupAdmin'
import { InviteDialog } from './InviteDialog'
import { HistorySearchBar, MatchHistory } from './MatchHistory'
import { pullGroup, syncGroup } from './groupsSync'
import { getSyncProblem, isPending, subscribeSyncProblem } from './matchesSync'
import { leaveGroup, setGroupInviteCode } from './groupsStorage'
import { computePoints, pointChanges } from '../matches/points'
import { removeMembership } from './membership'
import { useGroup } from './useGroup'
import { useGroupSync } from './useGroupSync'
import { useLiveMatch } from './useLiveMatch'
import styles from './GroupScreen.module.css'

const POINTS_DELTA_KEY = 'trucostats:pointsDelta'

function readPointsDelta(): string | null {
  try {
    return sessionStorage.getItem(POINTS_DELTA_KEY)
  } catch {
    return null
  }
}

export function GroupScreen() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { group, matches, allMatches, setGroup, reload } = useGroup(id)
  const session = useSession()
  const syncProblem = useSyncExternalStore(
    subscribeSyncProblem,
    getSyncProblem,
    () => null,
  )
  const [game, setGame] = useState<PersistedGame | null>(null)
  // Partidas de grupo que están contando otros integrantes (se ven desde aquí);
  // la que cuenta esta misma persona no se muestra.
  const { lives } = useLiveMatch(group, 6000)
  const ownLiveId = game ? contextOf(game).liveId : undefined
  const othersLive = lives.filter(
    (item) => item.id !== ownLiveId && item.status === 'live',
  )
  const [confirmingLeave, setConfirmingLeave] = useState(false)
  const [inviting, setInviting] = useState(false)
  const [renaming, setRenaming] = useState(false)
  // Grupo del servidor sin nadie vinculado (creado antes de las cuentas): la
  // persona que lo creó elige cuál integrante es.
  const [claiming, setClaiming] = useState(false)
  const claimDismissedRef = useRef(false)
  // Cuando el servidor no sabe qué integrante es esta cuenta: cómo elegirlo y
  // cuáles ya están elegidos.
  const [link, setLink] = useState<{
    mode: 'claim' | 'join'
    taken: string[]
  } | null>(null)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [leaveError, setLeaveError] = useState<string | null>(null)
  // Aviso de puntos que deja la partida recién terminada: se lee al abrir la
  // pantalla y desaparece solo a los 4 segundos.
  const [pointsDelta, setPointsDelta] = useState<string | null>(readPointsDelta)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  // El historial muestra solo las partidas válidas; las canceladas tienen su
  // propia pantalla ("Canceladas", en el menú).
  const valid = useMemo(
    () => (allMatches ?? []).filter((match) => !match.canceled),
    [allMatches],
  )
  // Qué integrante es la persona de este celular (null si no se sabe).
  const userId = group?.myMemberId ?? null
  // Cuántos puntos sumó o restó la persona en cada partida.
  const changes = useMemo(
    () =>
      group && matches
        ? pointChanges(
            group.members.map((member) => member.id),
            matches,
          )
        : new Map<string, Map<string, number>>(),
    [group, matches],
  )
  const myPoints = useMemo(() => {
    if (!group || !matches || !userId) {
      return null
    }
    const map = computePoints(
      group.members.map((member) => member.id),
      matches,
    )
    return map.get(userId) ?? null
  }, [group, matches, userId])

  // Si el grupo está en el servidor y hay sesión, se comprueba que el servidor
  // sepa qué integrante es esta cuenta: sin ese vínculo no se envían ni se reciben
  // partidas (ni se transmite en vivo), y todo falla en silencio. Si no lo sabe, se
  // pregunta quién es.
  const claimCode = group?.inviteCode
  const registered = isRegistered(session)
  const hasSession = session !== null
  useEffect(() => {
    if (!claimCode || !hasSession) {
      return
    }
    let active = true
    fetchGroupByCode(claimCode)
      .then((remote) => {
        if (!active) {
          return
        }
        if (remote.myMemberId) {
          setLink(null)
          return
        }
        // Sin ningún administrador vinculado (grupo creado antes de las cuentas),
        // quien tiene cuenta registrada puede reclamar su lugar de administrador;
        // en los demás casos hay que elegir un lugar libre.
        const adminLinked = remote.group.adminMemberIds.some((id) =>
          remote.claimedMemberIds.includes(id),
        )
        setLink({
          mode: registered && !adminLinked ? 'claim' : 'join',
          taken: remote.claimedMemberIds,
        })
        // Se pregunta una vez; si se cierra la pregunta, queda el aviso para
        // reabrirla.
        if (!claimDismissedRef.current) {
          setClaiming(true)
        }
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [claimCode, hasSession, registered])

  useEffect(() => {
    if (!group) {
      return
    }
    let active = true
    void loadGame(groupSlot(group.id)).then((stored) => {
      if (active) {
        setGame(stored)
      }
    })
    return () => {
      active = false
    }
  }, [group])

  // Envía las partidas pendientes y trae lo que cambiaron los demás.
  useGroupSync(id, reload)

  useEffect(() => {
    if (!pointsDelta) {
      return
    }
    try {
      sessionStorage.removeItem(POINTS_DELTA_KEY)
    } catch {
      // Sin almacenamiento no hay nada que borrar.
    }
    const timer = setTimeout(() => setPointsDelta(null), 4000)
    return () => clearTimeout(timer)
  }, [pointsDelta])

  if (!group || !matches) {
    return (
      <Screen>
        <PageHeader
          title="Grupo"
          leading={
            <HeaderIconButton label="Volver" onClick={() => navigate('/')}>
              <BackIcon />
            </HeaderIconButton>
          }
        />
        <ScreenContent>{null}</ScreenContent>
      </Screen>
    )
  }

  const pendingCount = matches.filter(isPending).length
  const inProgress = game && hasMoves(game) ? game : null
  const score = inProgress ? gameScore(inProgress) : null
  const willDelete = group.members.length === 1

  // Si el grupo todavía no está en el servidor, se registra antes de invitar.
  const handleInvite = async () => {
    if (group.inviteCode) {
      setInviting(true)
      return
    }
    try {
      const inviteCode = await registerGroup(group)
      const updated = await setGroupInviteCode(group.id, inviteCode)
      if (updated) {
        setGroup(updated)
      }
      setInviting(true)
    } catch (error) {
      setInviteError(
        error instanceof ApiError
          ? error.message
          : 'Necesitas conexión a Internet para invitar a otras personas.',
      )
    }
  }

  const toggleSearch = () => {
    setSearching((open) => !open)
    setQuery('')
  }

  const handleLeave = async () => {
    // Con el grupo en el servidor y sesión iniciada, primero se avisa al
    // servidor para que el integrante quede libre. Sin conexión no se sale, para
    // no dejarlo vinculado; si el servidor ya no nos reconoce, se sale igual.
    if (group.inviteCode && getToken()) {
      try {
        await leaveRemoteGroup(group.inviteCode)
      } catch (error) {
        const unknown =
          error instanceof ApiError && [401, 403, 404].includes(error.status)
        if (!unknown) {
          setConfirmingLeave(false)
          setLeaveError(
            error instanceof ApiError
              ? error.message
              : 'Necesitas conexión a Internet para salir del grupo.',
          )
          return
        }
      }
    }
    await leaveGroup(group)
    removeMembership(group.id)
    navigate('/')
  }

  return (
    <Screen>
      <PageHeader
        title={group.name}
        // Tocar el nombre lo cambia: los administradores, o quien tiene un
        // grupo que todavía no se compartió.
        {...(isGroupAdmin(group) || !group.inviteCode
          ? {
              onTitleClick: () => setRenaming(true),
              titleActionLabel: 'Cambiar nombre del grupo',
            }
          : {})}
        center={
          <span className={styles.headerInfo}>
            {pendingCount > 0 && (
              <span
                className={styles.pendingBadge}
                role="status"
                aria-label={`${pendingCount} ${pendingCount === 1 ? 'partida sin enviar' : 'partidas sin enviar'}`}
                title="Se enviarán al servidor cuando haya conexión"
              >
                <CloudOffIcon size={18} />
                {pendingCount}
              </span>
            )}
            {myPoints !== null && (
              <span className={styles.headerPoints}>{myPoints} Pts</span>
            )}
          </span>
        }
        leading={
          <HeaderIconButton label="Volver" onClick={() => navigate('/')}>
            <BackIcon />
          </HeaderIconButton>
        }
        trailing={
          <HeaderMenu
            label="Menú"
            items={[
              {
                label: searching ? 'Cerrar búsqueda' : 'Búsqueda',
                onClick: toggleSearch,
                icon: <SearchIcon />,
              },
              {
                label: 'Estadísticas',
                to: `/grupo/${group.id}/estadisticas`,
                icon: <ChartIcon />,
              },
              {
                label: 'Canceladas',
                to: `/grupo/${group.id}/canceladas`,
                icon: <HistoryIcon />,
              },
              {
                label: 'Participantes',
                to: `/grupo/${group.id}/participantes`,
                icon: <PeopleIcon />,
              },
              {
                label: 'Invitar',
                onClick: handleInvite,
                icon: <ShareIcon />,
              },
              {
                label: 'Salir del grupo',
                onClick: () => setConfirmingLeave(true),
                icon: <ExitIcon />,
              },
            ]}
          />
        }
      />
      <ScreenContent flush>
        {syncProblem && pendingCount > 0 && !link && (
          <div className={styles.linkAlert}>
            <Notice>
              {pendingCount === 1
                ? 'No se pudo enviar tu partida'
                : 'No se pudieron enviar tus partidas'}
              : {syncProblem}
            </Notice>
            <Button
              variant="secondary"
              onClick={() => void syncGroup(group.id).then(reload)}
            >
              Reintentar
            </Button>
          </div>
        )}
        {link && !claiming && (
          <div className={styles.linkAlert}>
            <Notice>
              Tu cuenta no está vinculada a ningún integrante de este grupo, por
              eso no se envían ni se reciben partidas.
            </Notice>
            <Button variant="secondary" onClick={() => setClaiming(true)}>
              Elegir quién eres
            </Button>
          </div>
        )}
        {othersLive.map((live) => (
          <Link
            key={live.id}
            to={`/grupo/${group.id}/en-vivo/${live.id}`}
            className={styles.live}
          >
            <span className={styles.liveTag}>En vivo</span>
            <span className={styles.liveBody}>
              <span className={styles.liveTeams}>
                {participantNames(live.state.teams.nos) ?? 'Nosotros'} vs{' '}
                {participantNames(live.state.teams.ellos) ?? 'Ellos'}
              </span>
              <span className={styles.liveScore}>
                {live.state.scores.nos} – {live.state.scores.ellos}
              </span>
            </span>
            <span className={styles.liveGo}>
              <ChevronRightIcon size={24} />
            </span>
          </Link>
        ))}
        {searching && (
          <HistorySearchBar
            query={query}
            onChange={setQuery}
            onClose={toggleSearch}
          />
        )}
        <MatchHistory
          group={group}
          matches={valid}
          changes={changes}
          query={query}
          emptyText="Todavía no hay partidas"
          reload={reload}
        />
      </ScreenContent>
      {pointsDelta && (
        <div className={styles.deltaOverlay}>
          {pointsDelta
            .split(',')
            .map((item) => {
              const [id, val] = item.split(':')
              if (id === userId && val) {
                return (
                  <span key={id} className={styles.deltaText}>
                    {val.startsWith('-') ? val : `+${val}`} Pts
                  </span>
                )
              }
              return null
            })
            .filter(Boolean)}
        </div>
      )}
      <ScreenFooter>
        {inProgress && score ? (
          <ButtonLink
            to="/partida"
            variant="inverse"
            state={{
              gameContext: contextOf(inProgress),
              target: inProgress.target,
            }}
          >
            Continuar partida · {score.nos} – {score.ellos}
          </ButtonLink>
        ) : (
          <ButtonLink to={`/partida-grupo/${group.id}`} variant="inverse">
            Iniciar partida
          </ButtonLink>
        )}
      </ScreenFooter>
      {claiming && link && group.inviteCode && (
        <ClaimMemberDialog
          group={group}
          inviteCode={group.inviteCode}
          mode={link.mode}
          takenIds={link.taken}
          onClose={() => {
            setClaiming(false)
            claimDismissedRef.current = true
          }}
          onClaimed={() => {
            setClaiming(false)
            setLink(null)
            void pullGroup(group.id).then(reload)
          }}
        />
      )}
      {renaming && (
        <RenameGroupDialog
          group={group}
          onClose={() => setRenaming(false)}
          onSaved={(updated) => {
            setRenaming(false)
            setGroup(updated)
          }}
        />
      )}
      {inviting && group.inviteCode && (
        <InviteDialog
          group={{ ...group, inviteCode: group.inviteCode }}
          onClose={() => setInviting(false)}
        />
      )}
      {inviteError && (
        <Dialog title={inviteError} onClose={() => setInviteError(null)}>
          <Button onClick={() => setInviteError(null)}>Entendido</Button>
        </Dialog>
      )}
      {leaveError && (
        <Dialog title={leaveError} onClose={() => setLeaveError(null)}>
          <Button onClick={() => setLeaveError(null)}>Entendido</Button>
        </Dialog>
      )}
      {confirmingLeave && (
        <ConfirmDialog
          title={
            willDelete
              ? `¿Salir y eliminar “${group.name}”? Se borrarán las estadísticas del grupo. Tus partidas jugadas seguirán contando en tu perfil.`
              : `¿Quieres salir del grupo “${group.name}”?`
          }
          confirmLabel="Salir"
          onConfirm={handleLeave}
          onCancel={() => setConfirmingLeave(false)}
        />
      )}
    </Screen>
  )
}
