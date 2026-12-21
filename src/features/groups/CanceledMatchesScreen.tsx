import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BackIcon, SearchIcon } from '../../components/Icons'
import {
  HeaderIconButton,
  PageHeader,
  Screen,
  ScreenContent,
} from '../../components/ui'
import { HistorySearchBar, MatchHistory } from './MatchHistory'
import { useGroup } from './useGroup'
import { useGroupSync } from './useGroupSync'

// Las partidas canceladas de un grupo, aparte del historial (que muestra solo
// las válidas). Siguen a la vista de todos para que nadie pueda ocultar un
// resultado; desde aquí se pueden restaurar y ver quién las canceló.
export function CanceledMatchesScreen() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { group, allMatches, reload } = useGroup(id)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const canceled = useMemo(
    () => (allMatches ?? []).filter((match) => match.canceled),
    [allMatches],
  )

  // Lo que cancelan o restauran los demás se ve sin salir de la pantalla.
  useGroupSync(id, reload)

  const back = () => {
    if (
      typeof window.history.state?.idx === 'number' &&
      window.history.state.idx > 0
    ) {
      navigate(-1)
    } else {
      navigate(`/grupo/${id}`)
    }
  }
  const toggleSearch = () => {
    setSearching((open) => !open)
    setQuery('')
  }

  return (
    <Screen>
      <PageHeader
        title="Partidas canceladas"
        leading={
          <HeaderIconButton label="Volver" onClick={back}>
            <BackIcon />
          </HeaderIconButton>
        }
        trailing={
          <HeaderIconButton
            label={searching ? 'Cerrar búsqueda' : 'Búsqueda'}
            onClick={toggleSearch}
          >
            <SearchIcon />
          </HeaderIconButton>
        }
      />
      <ScreenContent flush>
        {group && allMatches && (
          <>
            {searching && (
              <HistorySearchBar
                query={query}
                onChange={setQuery}
                onClose={toggleSearch}
              />
            )}
            <MatchHistory
              group={group}
              matches={canceled}
              query={query}
              emptyText="No hay partidas canceladas"
              reload={reload}
            />
          </>
        )}
      </ScreenContent>
    </Screen>
  )
}
