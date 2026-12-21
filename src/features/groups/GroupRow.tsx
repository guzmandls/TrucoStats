import { Link } from 'react-router-dom'
import {
  ChevronRightIcon,
  CloudOffIcon,
  TrophyIcon,
} from '../../components/Icons'
import { AvatarStack } from '../../components/ui'
import { matchWhen, type GroupOverview } from '../matches/groupOverview'
import { avatarColors } from './avatar'
import type { Group } from './types'
import styles from './GroupRow.module.css'

const MAX_AVATARS = 8

interface GroupRowProps {
  group: Group
  overview: GroupOverview
  // Partidas de este grupo que todavía no llegaron al servidor.
  pending: number
}

function countsLabel(overview: GroupOverview): string {
  const members = overview.memberCount
  const matches = overview.matchCount
  return `${members} ${members === 1 ? 'integrante' : 'integrantes'} · ${matches} ${matches === 1 ? 'partida jugada' : 'partidas jugadas'}`
}

function PositionBadge({ position }: { position: number }) {
  return (
    <span className={styles.position}>
      {position <= 3 && (
        <span className={styles.trophy} data-trophy>
          <TrophyIcon place={position as 1 | 2 | 3} size={20} />
        </span>
      )}
      <span className={styles.positionValue}>{position}º</span>
    </span>
  )
}

// Un grupo en la pantalla principal: una banda negra con el nombre y una flecha
// ">" que indica que es un botón. Debajo, en papel: a la izquierda los
// avatares de los 8 primeros del ranking, las cantidades y la última partida;
// a la derecha, como cifra principal, tu puesto (con trofeo en el podio) y tus
// puntos.
export function GroupRow({ group, overview, pending }: GroupRowProps) {
  const colors = avatarColors(group.members.map((member) => member.id))
  const visible = overview.ranking.slice(0, MAX_AVATARS)
  const showPoints = overview.points !== null && overview.matchCount > 0
  return (
    <Link className={styles.row} to={`/grupo/${group.id}`}>
      <span className={styles.head}>
        <span className={styles.name}>{group.name}</span>
        {pending > 0 && (
          <span
            className={styles.pending}
            role="status"
            aria-label={`${pending} ${pending === 1 ? 'partida sin enviar' : 'partidas sin enviar'}`}
          >
            <CloudOffIcon size={18} />
            {pending}
          </span>
        )}
        <ChevronRightIcon size={22} />
      </span>
      <span className={styles.body}>
        <span className={styles.info}>
          <span className={styles.avatars}>
            <AvatarStack
              size={28}
              members={visible.map((member) => ({
                id: member.id,
                name: member.name,
                color: colors[member.id],
                src: member.avatar,
              }))}
            />
          </span>
          <span className={styles.counts}>{countsLabel(overview)}</span>
          <span className={styles.last}>
            {overview.last
              ? `Última partida: ${matchWhen(overview.last)}`
              : 'Sin partidas todavía'}
          </span>
        </span>
        {(overview.position !== null || showPoints) && (
          <span className={styles.standing}>
            {overview.position !== null && (
              <PositionBadge position={overview.position} />
            )}
            {showPoints && (
              <span className={styles.points}>
                <b>{overview.points}</b> Pts
              </span>
            )}
          </span>
        )}
      </span>
    </Link>
  )
}
