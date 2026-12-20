import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BackIcon, PencilIcon } from '../../components/Icons'
import {
  HeaderIconButton,
  Notice,
  PageHeader,
  Screen,
  ScreenContent,
  Section,
  StatRow,
} from '../../components/ui'
import { avatarColors } from '../groups/avatar'
import { fetchMemberProfile } from '../groups/groupsApi'
import { loadGroups } from '../groups/groupsStorage'
import { MemberStatsRows } from '../groups/MemberStats'
import { useGroup } from '../groups/useGroup'
import { memberStats } from '../matches/groupStats'
import { loadMatches } from '../matches/matchesStorage'
import { computePoints } from '../matches/points'
import { pullQuickMatches } from '../matches/quickSync'
import { personalSummary } from '../matches/stats'
import { activeMatches } from '../matches/status'
import { myMatches } from './myMatches'
import { ProfileView, type Personal } from './ProfileView'
import styles from './ProfileScreen.module.css'

type PersonalState = Personal | null | 'loading' | 'offline'

// El perfil de un integrante abierto desde un grupo: la misma página que el
// perfil del inicio (foto y estadísticas personales, que ven todos) más sus
// estadísticas en este grupo. Solo en el propio se puede editar.
export function MemberProfileScreen() {
  const { id, memberId } = useParams<{ id: string; memberId: string }>()
  const navigate = useNavigate()
  const { group, matches } = useGroup(id)
  const member = group?.members.find((item) => item.id === memberId) ?? null
  const isMe = !!group && group.myMemberId === memberId
  // Lo que se cargó y de qué integrante: si se pasa de un perfil a otro, el del
  // anterior no se muestra ni un instante.
  const [loaded, setLoaded] = useState<{
    memberId: string
    value: PersonalState
  } | null>(null)
  const personal: PersonalState =
    loaded && loaded.memberId === memberId ? loaded.value : 'loading'

  useEffect(() => {
    if (group && !member) {
      navigate(`/grupo/${group.id}/participantes`, { replace: true })
    }
  }, [group, member, navigate])

  // Las tuyas se calculan en el celular; las de los demás las da el servidor
  // (suman sus partidas rápidas y las de todos sus grupos).
  const inviteCode = group?.inviteCode
  useEffect(() => {
    if (!group || !memberId) {
      return
    }
    let active = true
    const show = (value: PersonalState) => {
      if (active) {
        setLoaded({ memberId, value })
      }
    }
    if (isMe) {
      const load = () =>
        Promise.all([loadMatches(), loadGroups()]).then(([all, groups]) =>
          show({
            ...personalSummary(myMatches(activeMatches(all), groups)),
            groups: groups.length,
          }),
        )
      void load()
      void pullQuickMatches().then(load)
    } else if (inviteCode) {
      fetchMemberProfile(inviteCode, memberId)
        .then(show)
        .catch(() => show('offline'))
    }
    return () => {
      active = false
    }
  }, [group, inviteCode, isMe, memberId])

  const points = useMemo(() => {
    if (!group || !matches || !member) {
      return null
    }
    return (
      computePoints(
        group.members.map((item) => item.id),
        matches,
      ).get(member.id) ?? 0
    )
  }, [group, matches, member])

  const back = () => {
    if (
      typeof window.history.state?.idx === 'number' &&
      window.history.state.idx > 0
    ) {
      navigate(-1)
    } else {
      navigate(`/grupo/${id}/participantes`)
    }
  }
  const edit = () => navigate('/perfil/editar')

  // En un grupo que no está en el servidor, solo se conocen las tuyas.
  const shown: PersonalState =
    group && !isMe && !inviteCode ? null : personal

  // La misma barra mientras se espera y después: no cambia al aparecer la página.
  const header = (
    <PageHeader
      title={member?.name ?? ''}
      center={
        points === null ? undefined : (
          <span className={styles.headerPoints}>{points} Pts</span>
        )
      }
      leading={
        <HeaderIconButton label="Volver" onClick={back}>
          <BackIcon />
        </HeaderIconButton>
      }
      trailing={
        isMe ? (
          <HeaderIconButton label="Editar perfil" onClick={edit}>
            <PencilIcon />
          </HeaderIconButton>
        ) : undefined
      }
    />
  )

  // La página se dibuja recién cuando se sabe todo lo que muestra (también si
  // esa persona tiene cuenta, que lo dice el servidor): así no aparece primero
  // sin las estadísticas personales y después cambia.
  if (!group || !matches || !member || shown === 'loading') {
    return (
      <Screen>
        {header}
        <ScreenContent>{null}</ScreenContent>
      </Screen>
    )
  }

  const colors = avatarColors(group.members.map((item) => item.id))
  const stats = memberStats(member, matches)

  return (
    <Screen>
      {header}
      <ScreenContent flush>
        <ProfileView
          photo={{
            name: member.name,
            color: colors[member.id],
            src: member.avatar,
          }}
          onPhoto={isMe ? edit : undefined}
          personal={shown === 'offline' ? null : shown}
        >
          {shown === 'offline' && (
            <div className={styles.notice}>
              <Notice>
                Necesitas conexión para ver sus estadísticas personales.
              </Notice>
            </div>
          )}
          <Section title={`Estadísticas en “${group.name}”`}>
            <StatRow label="Jugadas" value={stats.played} />
            <StatRow label="Victorias" value={stats.wins} />
            <StatRow
              label="Porcentaje de victorias"
              value={stats.winRate === null ? '—' : `${stats.winRate}%`}
            />
            <MemberStatsRows
              stats={stats}
              members={group.members}
              colors={colors}
            />
          </Section>
        </ProfileView>
      </ScreenContent>
    </Screen>
  )
}
