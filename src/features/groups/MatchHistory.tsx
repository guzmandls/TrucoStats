import { useEffect, useMemo, useRef, useState } from 'react'
import { CloseIcon } from '../../components/Icons'
import {
  Button,
  Dialog,
  EmptyNote,
  Notice,
  TextInput,
} from '../../components/ui'
import { ApiError } from '../../lib/api'
import { dayKey, dayLabel } from '../matches/dayLabel'
import { saveMatch } from '../matches/matchesStorage'
import { filterMatches } from '../matches/search'
import type { Match } from '../matches/types'
import { cancelRemoteMatch, restoreRemoteMatch } from './groupsApi'
import { HistoryRow } from './HistoryRow'
import { MatchHistoryDialog } from './MatchHistoryDialog'
import type { MatchAction } from './matchActions'
import { isPending, syncPendingMatches } from './matchesSync'
import type { Group } from './types'
import styles from './MatchHistory.module.css'

// Cuántas partidas se muestran de una vez; al llegar al final se cargan más.
const PAGE_SIZE = 20

interface HistorySearchBarProps {
  query: string
  onChange: (query: string) => void
  onClose: () => void
}

// Barra para buscar en un historial por jugador, fecha o resultado.
export function HistorySearchBar({
  query,
  onChange,
  onClose,
}: HistorySearchBarProps) {
  return (
    <div className={styles.searchBar}>
      <TextInput
        className={styles.searchInput}
        type="search"
        aria-label="Buscar en el historial"
        autoComplete="off"
        placeholder="Jugador, fecha o resultado"
        autoFocus
        value={query}
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        type="button"
        className={styles.searchClose}
        aria-label="Cerrar búsqueda"
        onClick={onClose}
      >
        <CloseIcon size={20} />
      </button>
    </div>
  )
}

interface DaysProps {
  matches: Match[]
  group: Group
  changes?: Map<string, Map<string, number>>
  onAction: (match: Match, action: MatchAction) => void
  onShowHistory?: (match: Match) => void
}

// Las partidas agrupadas por día, de a 20: cuando el final de la lista se
// acerca a la pantalla, se muestran 20 más (scroll infinito).
function Days({ matches, group, changes, onAction, onShowHistory }: DaysProps) {
  const [visible, setVisible] = useState(PAGE_SIZE)
  const sentinelRef = useRef<HTMLDivElement>(null)
  // Sin IntersectionObserver (navegadores muy viejos) se muestran todas.
  const paged = typeof IntersectionObserver !== 'undefined'
  const shown = paged ? matches.slice(0, visible) : matches
  const hasMore = shown.length < matches.length

  useEffect(() => {
    const end = sentinelRef.current
    if (!end || !hasMore) {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible((count) => count + PAGE_SIZE)
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(end)
    return () => observer.disconnect()
  }, [hasMore, visible])

  const days = shown.reduce<{ key: string; label: string; matches: Match[] }[]>(
    (list, match) => {
      const key = dayKey(match.playedAt)
      const last = list[list.length - 1]
      if (last?.key === key) {
        last.matches.push(match)
      } else {
        list.push({ key, label: dayLabel(match.playedAt), matches: [match] })
      }
      return list
    },
    [],
  )
  const userId = group.myMemberId ?? ''

  return (
    <div data-testid="historial">
      {days.map((day) => (
        <section key={day.key}>
          <h2 className={styles.day}>{day.label}</h2>
          {day.matches.map((match) => (
            <HistoryRow
              key={match.id}
              match={match}
              group={group}
              pointChange={changes?.get(match.id)?.get(userId) ?? null}
              onAction={onAction}
              onShowHistory={onShowHistory}
            />
          ))}
        </section>
      ))}
      {hasMore && <div ref={sentinelRef} aria-hidden="true" />}
    </div>
  )
}

interface MatchHistoryProps {
  group: Group
  // Las partidas a mostrar, la más reciente primero.
  matches: Match[]
  // Cuántos puntos sumó o restó cada integrante en cada partida.
  changes?: Map<string, Map<string, number>>
  // Lo que se busca ('' muestra todas).
  query: string
  // Qué se dice si no hay ninguna partida.
  emptyText: string
  // Para volver a leer las partidas después de cancelar o restaurar una.
  reload: () => void
}

// Un historial de partidas de un grupo: agrupado por día, con búsqueda y con
// las opciones de cada partida (cancelar, restaurar, ver su historial).
export function MatchHistory({
  group,
  matches,
  changes,
  query,
  emptyText,
  reload,
}: MatchHistoryProps) {
  const found = useMemo(() => filterMatches(matches, query), [matches, query])
  const [historyOf, setHistoryOf] = useState<Match | null>(null)
  // Partida sobre la que se está cancelando o restaurando.
  const [acting, setActing] = useState<{
    match: Match
    action: MatchAction
  } | null>(null)
  const [reason, setReason] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const closeAction = () => {
    setActing(null)
    setReason('')
    setActionError(null)
  }

  // Cancela o restaura en el servidor y deja la partida igual en este celular.
  // Hace falta conexión: el servidor es quien valida los permisos.
  const handleConfirmAction = async () => {
    if (!acting) {
      return
    }
    const { match, action } = acting
    setBusy(true)
    setActionError(null)
    try {
      // Una partida que todavía no se envió se cancela o se restaura aquí, sin
      // conexión: se guarda así y sube al servidor junto con la partida.
      if (isPending(match)) {
        const { canceled, ...rest } = match
        void canceled
        await saveMatch(
          action === 'cancel'
            ? {
                ...rest,
                canceled: {
                  at: new Date().toISOString(),
                  by: group.myMemberId ?? null,
                  reason: reason.trim() === '' ? null : reason.trim(),
                },
              }
            : rest,
        )
        closeAction()
        reload()
        void syncPendingMatches().then((sent) =>
          sent > 0 ? reload() : undefined,
        )
        return
      }
      if (!group.inviteCode) {
        setActionError('El grupo todavía no está en el servidor.')
        return
      }
      const remote =
        action === 'cancel'
          ? await cancelRemoteMatch(group.inviteCode, match.id, reason)
          : await restoreRemoteMatch(group.inviteCode, match.id)
      const { canceled, ...rest } = match
      void canceled
      await saveMatch({
        ...rest,
        syncedAt: match.syncedAt ?? new Date().toISOString(),
        ...(remote.createdBy ? { createdBy: remote.createdBy } : {}),
        ...(remote.registeredAt ? { registeredAt: remote.registeredAt } : {}),
        ...(remote.canceled ? { canceled: remote.canceled } : {}),
      })
      closeAction()
      reload()
    } catch (error) {
      setActionError(
        error instanceof ApiError && error.status !== 404
          ? error.message
          : 'Necesitas conexión a Internet para hacerlo. Inténtalo de nuevo cuando la tengas.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {matches.length === 0 ? (
        <EmptyNote>{emptyText}</EmptyNote>
      ) : found.length === 0 ? (
        <EmptyNote>Ninguna partida coincide con la búsqueda</EmptyNote>
      ) : (
        // Al cambiar la búsqueda se vuelve a mostrar desde las primeras 20.
        <Days
          key={query}
          matches={found}
          group={group}
          changes={changes}
          onAction={(match, action) => setActing({ match, action })}
          onShowHistory={
            group.inviteCode && group.myMemberId ? setHistoryOf : undefined
          }
        />
      )}
      {historyOf && group.inviteCode && (
        <MatchHistoryDialog
          inviteCode={group.inviteCode}
          matchId={historyOf.id}
          onClose={() => setHistoryOf(null)}
        />
      )}
      {acting?.action === 'cancel' && (
        <Dialog
          title="¿Cancelar esta partida?"
          onClose={closeAction}
          closeButton
        >
          <TextInput
            aria-label="Motivo (opcional)"
            autoComplete="off"
            placeholder="Motivo (opcional)"
            value={reason}
            maxLength={200}
            onChange={(event) => setReason(event.target.value)}
          />
          {actionError && <Notice>{actionError}</Notice>}
          <Button disabled={busy} onClick={() => void handleConfirmAction()}>
            Cancelar partida
          </Button>
        </Dialog>
      )}
      {acting?.action === 'restore' && (
        <Dialog
          title="¿Restaurar esta partida?"
          onClose={closeAction}
          closeButton
        >
          {actionError && <Notice>{actionError}</Notice>}
          <Button disabled={busy} onClick={() => void handleConfirmAction()}>
            Restaurar partida
          </Button>
        </Dialog>
      )}
    </>
  )
}
