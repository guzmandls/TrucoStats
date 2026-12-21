import type { Team } from '../counter/counterLogic'
import type { Match } from './types'

// Sistema de puntos (Pts) de un grupo: un Elo, como el del ajedrez. Todos
// empiezan en 1500. Antes de cada partida se calcula qué tan probable era que
// ganara cada equipo según sus puntos; después, lo que suma el ganador lo resta
// el perdedor, y es más cuanto más sorprendente fue el resultado: ganarle a
// alguien con más puntos suma mucho, y ganarle a alguien con menos, poco. Las
// partidas a más puntos y las goleadas mueven más. Está explicado paso a paso,
// con ejemplos, en docs/requisitos.md (§6.4).

export const START_POINTS = 1500
// Lo que se mueve en una partida a 30 con diferencia media, entre rivales
// parejos y con escala 1, es la mitad de 2 × BASE (es decir, BASE).
export const BASE = 30
// Agranda los números para que los puntos se separen más, sin cambiar el orden
// de la tabla: con 1,5 una partida pareja a 30 mueve unos 45 puntos.
export const SCALE = 1.5
// Cuántos puntos de diferencia hacen que un equipo sea 10 veces más probable
// ganador que el otro (400 en el Elo clásico, multiplicado por la escala).
export const RATING_DIVISOR = 400 * SCALE
// Lo que se mueve en una partida es K_PER_SIZE × tamaño × (resultado −
// probabilidad de ganar).
export const K_PER_SIZE = 2 * SCALE

const TARGET_BASE = 30
const TARGET_FACTOR_MIN = 0.5
const TARGET_FACTOR_MAX = 1.5
const MARGIN_FACTOR_MIN = 0.75
const MARGIN_FACTOR_RANGE = 0.5

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

// Las partidas a más puntos mueven más y las más cortas, menos (de la mitad a una
// vez y media lo normal): una partida a 30 es la referencia.
export function targetFactor(match: Match): number {
  return clamp(match.target / TARGET_BASE, TARGET_FACTOR_MIN, TARGET_FACTOR_MAX)
}

// La diferencia de la partida ajusta el movimiento: ganar muy ajustado mueve 0,75
// de lo normal y golear (ganar por todo el objetivo, por ejemplo 40 a 0) mueve
// 1,25.
export function marginFactor(match: Match): number {
  const target = match.target > 0 ? match.target : 1
  const diff = Math.abs(match.scores.nos - match.scores.ellos)
  return MARGIN_FACTOR_MIN + MARGIN_FACTOR_RANGE * Math.min(1, diff / target)
}

// Probabilidad de que gane un equipo con `own` puntos (promedio) contra uno con
// `rival`: 0,5 si son parejos, más si tiene más puntos.
export function expectedScore(own: number, rival: number): number {
  return 1 / (1 + 10 ** ((rival - own) / RATING_DIVISOR))
}

function average(points: Map<string, number>, ids: string[]): number {
  if (ids.length === 0) {
    return 0
  }
  const total = ids.reduce((sum, id) => sum + (points.get(id) ?? 0), 0)
  return total / ids.length
}

function startingPoints(memberIds: string[]): Map<string, number> {
  const points = new Map<string, number>()
  for (const id of memberIds) {
    points.set(id, START_POINTS)
  }
  return points
}

function inOrder(matches: Match[]): Match[] {
  return matches.slice().sort((a, b) => a.playedAt.localeCompare(b.playedAt))
}

// Aplica una partida a los puntos de los integrantes y devuelve cuánto cambió
// cada uno (los que no jugaron no aparecen). Solo cuentan los integrantes del
// grupo: los invitados no suman ni restan.
function applyMatch(
  points: Map<string, number>,
  match: Match,
): Map<string, number> {
  const changes = new Map<string, number>()
  const teamIds = (side: Team) =>
    match.teams[side]
      .map((participant) => participant.id)
      .filter((id) => points.has(id))
  const nos = teamIds('nos')
  const ellos = teamIds('ellos')
  if (nos.length === 0 || ellos.length === 0) {
    return changes
  }
  const expectedNos = expectedScore(
    average(points, nos),
    average(points, ellos),
  )
  const size = BASE * targetFactor(match) * marginFactor(match)
  const resultNos = match.winner === 'nos' ? 1 : 0
  // Lo que suma cada integrante de "nos" (negativo si perdió). Cada integrante
  // de "ellos" mueve lo mismo, al revés.
  const delta = K_PER_SIZE * size * (resultNos - expectedNos)

  for (const side of ['nos', 'ellos'] as Team[]) {
    const change = side === 'nos' ? delta : -delta
    for (const id of teamIds(side)) {
      const current = points.get(id) ?? START_POINTS
      // Nadie baja de 0 puntos (en la práctica no se llega).
      const next = Math.max(0, Math.round(current + change))
      points.set(id, next)
      changes.set(id, next - current)
    }
  }
  return changes
}

export function computePoints(
  memberIds: string[],
  matches: Match[],
): Map<string, number> {
  const points = startingPoints(memberIds)
  for (const match of inOrder(matches)) {
    applyMatch(points, match)
  }
  return points
}

// Cuántos puntos sumó o restó cada integrante en cada partida, recorriendo las
// partidas en orden cronológico. La clave de afuera es el id de la partida.
export function pointChanges(
  memberIds: string[],
  matches: Match[],
): Map<string, Map<string, number>> {
  const points = startingPoints(memberIds)
  const byMatch = new Map<string, Map<string, number>>()
  for (const match of inOrder(matches)) {
    byMatch.set(match.id, applyMatch(points, match))
  }
  return byMatch
}

export function computePointsDelta(
  memberIds: string[],
  matches: Match[],
  newMatch: Match,
): Map<string, number> {
  const before = computePoints(memberIds, matches)
  const after = computePoints(memberIds, [...matches, newMatch])
  const delta = new Map<string, number>()
  for (const id of memberIds) {
    const b = before.get(id) ?? START_POINTS
    const a = after.get(id) ?? START_POINTS
    delta.set(id, a - b)
  }
  return delta
}
