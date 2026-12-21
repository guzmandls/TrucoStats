import { describe, expect, it } from 'vitest'
import type { Match, Participant } from './types'
import {
  BASE,
  START_POINTS,
  computePoints,
  computePointsDelta,
  expectedScore,
  marginFactor,
  pointChanges,
  targetFactor,
} from './points'
let sequence = 0

const juan: Participant = { id: 'm1', name: 'Juan' }
const pedro: Participant = { id: 'm2', name: 'Pedro' }
const luis: Participant = { id: 'm3', name: 'Luis' }
const ana: Participant = { id: 'm4', name: 'Ana' }

function buildMatch(overrides: Partial<Match> = {}): Match {
  sequence += 1
  return {
    id: `match-${sequence}`,
    type: 'group',
    groupId: 'g1',
    modality: '2v2',
    playedAt: new Date(Date.UTC(2026, 0, 1, 0, sequence)).toISOString(),
    durationSeconds: 600,
    target: 40,
    winner: 'nos',
    teams: { nos: [juan, pedro], ellos: [luis, ana] },
    scores: { nos: 40, ellos: 0 },
    ...overrides,
  }
}

const ALL = ['m1', 'm2', 'm3', 'm4']

// Un 1 contra 1 a 30 con una diferencia media (el factor de diferencia es ~1).
function duel(a: Participant, b: Participant, winner: 'nos' | 'ellos' = 'nos') {
  return buildMatch({
    teams: { nos: [a], ellos: [b] },
    modality: '1v1',
    target: 30,
    winner,
    scores: winner === 'nos' ? { nos: 30, ellos: 15 } : { nos: 15, ellos: 30 },
  })
}

describe('arranque', () => {
  it('todos empiezan en 1500 puntos', () => {
    const points = computePoints(ALL, [])
    for (const id of ALL) {
      expect(points.get(id)).toBe(START_POINTS)
    }
    expect(START_POINTS).toBe(1500)
  })

  it('entre parejos, una partida a 30 con diferencia media mueve 45 puntos', () => {
    const match = duel(juan, luis)
    const changes = pointChanges(ALL, [match]).get(match.id)
    expect(changes?.get('m1')).toBe(45)
    expect(changes?.get('m3')).toBe(-45)
  })

  it('perder resta desde la primera partida', () => {
    const points = computePoints(ALL, [duel(juan, luis)])
    expect(points.get('m3')).toBeLessThan(START_POINTS)
  })

  it('lo que suma un equipo lo resta el otro', () => {
    const match = buildMatch({ scores: { nos: 40, ellos: 25 } })
    const changes = pointChanges(ALL, [match]).get(match.id)
    const total = ALL.reduce((sum, id) => sum + (changes?.get(id) ?? 0), 0)
    expect(total).toBe(0)
    expect(changes?.get('m1')).toBe(changes?.get('m2'))
    expect(changes?.get('m3')).toBe(-(changes?.get('m1') ?? 0))
  })
})

describe('factores', () => {
  it('la probabilidad de ganar es 0,5 entre parejos y crece con la diferencia de puntos', () => {
    expect(expectedScore(1500, 1500)).toBe(0.5)
    expect(expectedScore(1800, 1500)).toBeGreaterThan(0.5)
    expect(expectedScore(1500, 1800)).toBeLessThan(0.5)
    // 600 puntos de diferencia (400 × escala 1,5): 10 a 1.
    expect(expectedScore(2100, 1500)).toBeCloseTo(10 / 11, 4)
  })

  it('las partidas a más puntos mueven más (de 0,5 a 1,5 de lo normal)', () => {
    expect(targetFactor(buildMatch({ target: 30 }))).toBe(1)
    expect(targetFactor(buildMatch({ target: 40 }))).toBeCloseTo(1.333, 2)
    expect(targetFactor(buildMatch({ target: 15 }))).toBe(0.5)
    expect(targetFactor(buildMatch({ target: 10 }))).toBe(0.5)
    expect(targetFactor(buildMatch({ target: 100 }))).toBe(1.5)
  })

  it('ganar ajustado mueve 0,75 de lo normal y golear, 1,25', () => {
    expect(marginFactor(buildMatch({ scores: { nos: 40, ellos: 40 } }))).toBe(
      0.75,
    )
    expect(marginFactor(buildMatch({ scores: { nos: 40, ellos: 0 } }))).toBe(
      1.25,
    )
    expect(
      marginFactor(buildMatch({ scores: { nos: 40, ellos: 39 } })),
    ).toBeCloseTo(0.7625, 4)
  })

  it('el tamaño base de una partida a 30 con diferencia media es de 30 puntos', () => {
    const match = duel(juan, luis)
    expect(BASE * targetFactor(match) * marginFactor(match)).toBe(30)
  })
})

describe('computePoints', () => {
  it('quien no juega no cambia', () => {
    const points = computePoints([...ALL, 'm5'], [duel(juan, luis)])
    expect(points.get('m5')).toBe(START_POINTS)
  })

  it('golear suma más que ganar ajustado', () => {
    const goleada = computePoints(ALL, [
      buildMatch({ scores: { nos: 40, ellos: 0 } }),
    ])
    const ajustado = computePoints(ALL, [
      buildMatch({ scores: { nos: 40, ellos: 39 } }),
    ])
    expect(goleada.get('m1') ?? 0).toBeGreaterThan(ajustado.get('m1') ?? 0)
  })

  it('una partida a más puntos mueve más', () => {
    const corta = computePoints(ALL, [
      buildMatch({ target: 20, scores: { nos: 20, ellos: 10 } }),
    ])
    const larga = computePoints(ALL, [
      buildMatch({ target: 40, scores: { nos: 40, ellos: 20 } }),
    ])
    expect(larga.get('m1') ?? 0).toBeGreaterThan(corta.get('m1') ?? 0)
  })

  it('ganarle a un rival con más puntos suma más que ganarle a uno con menos', () => {
    // m1 sube y m3 baja. Después m4 (en 1500) le gana a cada uno.
    const warmup = Array.from({ length: 8 }, () => duel(juan, luis))
    const base = computePoints(ALL, warmup)
    expect(base.get('m1') ?? 0).toBeGreaterThan(START_POINTS)
    expect(base.get('m3') ?? 0).toBeLessThan(START_POINTS)

    const vsStrong = duel(ana, juan)
    const vsWeak = duel(ana, luis)
    const strongGain =
      pointChanges(ALL, [...warmup, vsStrong])
        .get(vsStrong.id)
        ?.get('m4') ?? 0
    const weakGain =
      pointChanges(ALL, [...warmup, vsWeak])
        .get(vsWeak.id)
        ?.get('m4') ?? 0
    expect(strongGain).toBeGreaterThan(weakGain)
  })

  it('perder contra un rival con menos puntos resta más que perder contra uno con más', () => {
    const warmup = Array.from({ length: 8 }, () => duel(juan, luis))
    const vsWeak = duel(luis, ana)
    const vsStrong = duel(juan, ana)
    const lossVsWeak =
      pointChanges(ALL, [...warmup, vsWeak])
        .get(vsWeak.id)
        ?.get('m4') ?? 0
    const lossVsStrong =
      pointChanges(ALL, [...warmup, vsStrong])
        .get(vsStrong.id)
        ?.get('m4') ?? 0
    expect(lossVsWeak).toBeLessThan(lossVsStrong)
    expect(lossVsStrong).toBeLessThan(0)
  })

  it('nunca deja un puntaje negativo', () => {
    const matches = Array.from({ length: 500 }, () =>
      buildMatch({
        teams: { nos: [juan], ellos: [luis] },
        target: 40,
        scores: { nos: 40, ellos: 0 },
      }),
    )
    const points = computePoints(ALL, matches)
    expect(points.get('m3') ?? -1).toBeGreaterThanOrEqual(0)
  })

  it('procesa las partidas en orden cronológico sin importar el orden de entrada', () => {
    const early = buildMatch({ scores: { nos: 40, ellos: 0 } })
    early.playedAt = '2026-01-01T00:00:00.000Z'
    const late = buildMatch({
      winner: 'ellos',
      scores: { nos: 10, ellos: 40 },
    })
    late.playedAt = '2026-02-01T00:00:00.000Z'
    const a = computePoints(ALL, [early, late])
    const b = computePoints(ALL, [late, early])
    expect(a.get('m1')).toBe(b.get('m1'))
  })

  it('los jugadores que no son del grupo (invitados) no cuentan', () => {
    const match = buildMatch({
      teams: {
        nos: [juan, { id: 'x1', name: 'Beto' }],
        ellos: [luis],
      },
      scores: { nos: 40, ellos: 0 },
    })
    const points = computePoints(ALL, [match])
    expect(points.has('x1')).toBe(false)
    expect(points.get('m1')).toBeGreaterThan(START_POINTS)
  })

  it('computePointsDelta dice cuánto cambió cada uno con la partida nueva', () => {
    const newMatch = duel(juan, luis)
    const delta = computePointsDelta(ALL, [], newMatch)
    expect(delta.get('m1')).toBe(45)
    expect(delta.get('m3')).toBe(-45)
    expect(delta.get('m2')).toBe(0)
  })
})

describe('a la larga', () => {
  it('dos jugadores parejos se quedan cerca de los 1500 puntos', () => {
    const matches = Array.from({ length: 160 }, (_, index) =>
      duel(juan, luis, index % 2 === 0 ? 'nos' : 'ellos'),
    )
    const points = computePoints(ALL, matches)
    for (const id of ['m1', 'm3']) {
      expect(points.get(id) ?? 0).toBeGreaterThan(1450)
      expect(points.get(id) ?? 0).toBeLessThan(1550)
    }
  })

  it('quien gana más que el otro queda más arriba, sin dispararse', () => {
    // m1 gana 2 de cada 3 partidas contra m3.
    const matches = Array.from({ length: 180 }, (_, index) =>
      duel(juan, luis, index % 3 === 2 ? 'ellos' : 'nos'),
    )
    const points = computePoints(ALL, matches)
    const m1 = points.get('m1') ?? 0
    const m3 = points.get('m3') ?? 0
    expect(m1).toBeGreaterThan(m3)
    // Con 2 de cada 3, la diferencia se acomoda cerca de la que corresponde a
    // esa probabilidad (unos 180 puntos con escala 1,5), y no sigue creciendo.
    expect(m1 - m3).toBeGreaterThan(100)
    expect(m1 - m3).toBeLessThan(400)
  })

  it('un invicto queda arriba de quien perdió más de lo que ganó', () => {
    // Pedro gana una sola vez; Luis gana una y pierde dos.
    const matches = [
      duel(luis, ana, 'ellos'),
      duel(luis, ana),
      duel(luis, juan, 'ellos'),
      duel(pedro, ana),
    ]
    const points = computePoints(ALL, matches)
    expect(points.get('m2') ?? 0).toBeGreaterThan(points.get('m3') ?? 0)
  })
})
