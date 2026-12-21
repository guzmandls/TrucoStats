// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { Env } from './groups'
import { registerTestUser, request } from './testAuth'
import { createTestDb } from './testDb'

let env: Env
// Sesión de la cuenta que crea el grupo (su administrador).
let token = ''
let code: string

function call(path: string, init?: RequestInit): Promise<Response> {
  return request(env, path, init, token)
}

function post(path: string, body: unknown): Promise<Response> {
  return call(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

const juan = { id: 'm1', name: 'Juan' }
const pedro = { id: 'm2', name: 'Pedro' }
const luis = { id: 'm3', name: 'Luis' }
const ana = { id: 'm4', name: 'Ana' }

function buildMatch(overrides: Record<string, unknown> = {}) {
  return {
    id: 'p1',
    type: 'group',
    modality: '2v2',
    playedAt: '2026-10-05T20:00:00.000Z',
    durationSeconds: 900,
    target: 30,
    winner: 'nos',
    teams: { nos: [juan, pedro], ellos: [luis, ana] },
    scores: { nos: 30, ellos: 21 },
    ...overrides,
  }
}

beforeEach(async () => {
  env = { DB: createTestDb() }
  token = await registerTestUser(env)
  const response = await post('/api/grupos', {
    id: 'g1',
    name: 'Los pibes',
    adminMemberId: 'm1',
    members: [juan, pedro, luis, ana],
  })
  code = ((await response.json()) as { inviteCode: string }).inviteCode
})

describe('POST /api/grupos/:código/partidas', () => {
  it('guarda la partida con sus equipos', async () => {
    const response = await post(`/api/grupos/${code}/partidas`, buildMatch())
    const body = (await response.json()) as { match: unknown }

    expect(response.status).toBe(201)
    // Vuelve tal como quedó: con quién la registró y cuándo.
    expect(body.match).toEqual({
      ...buildMatch(),
      groupId: 'g1',
      createdBy: expect.any(String),
      registeredAt: expect.any(String),
    })
  })

  it('acepta una duración nula', async () => {
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({ durationSeconds: null }),
    )

    expect(response.status).toBe(201)
  })

  it('es idempotente: reenviar la misma partida no la duplica', async () => {
    await post(`/api/grupos/${code}/partidas`, buildMatch())
    const again = await post(`/api/grupos/${code}/partidas`, buildMatch())

    expect(again.status).toBe(200)
    const count = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM matches',
    ).first<{
      n: number
    }>()
    expect(count?.n).toBe(1)
  })

  it('responde 409 si el id de la partida pertenece a otro grupo', async () => {
    await post(`/api/grupos/${code}/partidas`, buildMatch())
    const other = (await (
      await post('/api/grupos', {
        id: 'g2',
        name: 'Otros',
        adminMemberId: 'x1',
        members: [
          { id: 'x1', name: 'Rita' },
          { id: 'x2', name: 'Pablo' },
        ],
      })
    ).json()) as { inviteCode: string }

    const response = await post(
      `/api/grupos/${other.inviteCode}/partidas`,
      buildMatch({
        modality: '1v1',
        teams: {
          nos: [{ id: 'x1', name: 'Rita' }],
          ellos: [{ id: 'x2', name: 'Pablo' }],
        },
      }),
    )

    expect(response.status).toBe(409)
  })

  it('responde 404 con un código de grupo que no existe', async () => {
    const response = await post(
      `/api/grupos/${'0'.repeat(32)}/partidas`,
      buildMatch(),
    )

    expect(response.status).toBe(404)
  })

  it('rechaza un JSON inválido', async () => {
    const response = await call(`/api/grupos/${code}/partidas`, {
      method: 'POST',
      body: 'no es json',
    })

    expect(response.status).toBe(400)
  })

  it.each([
    ['rápida', { type: 'quick' }],
    ['sin id', { id: undefined }],
    ['con modalidad inválida', { modality: '4v4' }],
    ['con fecha inválida', { playedAt: 'ayer' }],
    ['con duración negativa', { durationSeconds: -5 }],
    ['con objetivo fuera de rango', { target: 105 }],
    ['con objetivo que no es múltiplo de 5', { target: 33 }],
    ['con puntajes no enteros', { scores: { nos: 30.5, ellos: 21 } }],
    ['con ganador que no tiene más puntos', { winner: 'ellos' }],
    ['con ganador inválido', { winner: 'empate' }],
    [
      'en que el ganador no llegó al objetivo',
      { scores: { nos: 25, ellos: 21 } },
    ],
    [
      'en que el perdedor también llegó al objetivo',
      { scores: { nos: 31, ellos: 30 } },
    ],
    [
      'cancelada con un motivo demasiado largo',
      { canceled: true, cancelReason: 'a'.repeat(201) },
    ],
    [
      'con equipos de otro tamaño que la modalidad',
      { teams: { nos: [juan], ellos: [luis, ana] } },
    ],
    [
      'con un jugador repetido',
      { teams: { nos: [juan, pedro], ellos: [juan, ana] } },
    ],
  ])('rechaza una partida %s', async (_name, overrides) => {
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch(overrides),
    )

    expect(response.status).toBe(400)
  })

  it('acepta una partida cancelada mientras se contaba aunque esté empatada', async () => {
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({ scores: { nos: 12, ellos: 12 }, canceled: true }),
    )

    expect(response.status).toBe(201)
  })

  it('una cancelada mientras se contaba se guarda ya cancelada, con motivo y en el historial de cambios', async () => {
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({
        scores: { nos: 12, ellos: 12 },
        canceled: true,
        cancelReason: ' Se fue la luz ',
      }),
    )
    const body = (await response.json()) as {
      match: { canceled?: { by: string | null; reason: string | null } }
    }

    expect(response.status).toBe(201)
    expect(body.match.canceled).toMatchObject({
      by: 'm1',
      reason: 'Se fue la luz',
    })
    const events = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM match_events WHERE match_id = 'p1' AND action = 'cancel'",
    ).first<{ n: number }>()
    expect(events?.n).toBe(1)
  })

  it('si la partida ya estaba sin cancelar, quien la registró la cancela al reenviarla aunque haya pasado el plazo', async () => {
    // Una abandonada (12 a 10) que llegó sin cancelar: antes el servidor recibía
    // la cancelación aparte. Registrada hace mucho: ya pasó la hora de plazo.
    const abandoned = buildMatch({
      scores: { nos: 12, ellos: 10 },
      canceled: true,
    })
    await post(`/api/grupos/${code}/partidas`, abandoned)
    await env.DB.prepare(
      "UPDATE matches SET canceled_at = NULL, canceled_by = NULL, registered_at = '2020-01-01T00:00:00.000Z' WHERE id = 'p1'",
    ).run()
    await env.DB.prepare('DELETE FROM match_events').run()

    const again = await post(`/api/grupos/${code}/partidas`, abandoned)
    const body = (await again.json()) as { match: { canceled?: unknown } }

    expect(again.status).toBe(200)
    expect(body.match.canceled).toBeDefined()
    // Reenviarla otra vez no la vuelve a cancelar.
    await post(`/api/grupos/${code}/partidas`, abandoned)
    const events = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM match_events WHERE match_id = 'p1'",
    ).first<{ n: number }>()
    expect(events?.n).toBe(1)
  })

  it('reenviar como cancelada una partida terminada no la cancela (no saltea el plazo)', async () => {
    await post(`/api/grupos/${code}/partidas`, buildMatch())
    await env.DB.prepare(
      "UPDATE matches SET registered_at = '2020-01-01T00:00:00.000Z' WHERE id = 'p1'",
    ).run()

    const again = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({ canceled: true }),
    )
    const body = (await again.json()) as { match: { canceled?: unknown } }

    expect(again.status).toBe(200)
    expect(body.match.canceled).toBeUndefined()
  })

  it('una partida cancelada tampoco puede tener un ganador con menos puntos', async () => {
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({ winner: 'ellos', canceled: true }),
    )

    expect(response.status).toBe(400)
  })

  it('rechaza jugadores que no son integrantes del grupo', async () => {
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({
        teams: {
          nos: [juan, pedro],
          ellos: [luis, { id: 'zzz', name: 'Intruso' }],
        },
      }),
    )

    expect(response.status).toBe(400)
    const count = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM matches',
    ).first<{
      n: number
    }>()
    expect(count?.n).toBe(0)
  })

  it('guarda a cada integrante con su nombre actual aunque la partida traiga uno viejo', async () => {
    // Una partida que estuvo pendiente en un celular trae el nombre que tenía
    // Juan cuando se jugó, antes de que se lo cambiaran.
    await env.DB.prepare(
      "UPDATE members SET name = 'Juancito' WHERE id = 'm1'",
    ).run()

    const response = await post(`/api/grupos/${code}/partidas`, buildMatch())
    const body = (await response.json()) as {
      match: { teams: { nos: { name: string }[] } }
    }

    expect(response.status).toBe(201)
    expect(body.match.teams.nos[0].name).toBe('Juancito')
    const stored = await env.DB.prepare(
      "SELECT name FROM match_players WHERE member_id = 'm1'",
    ).first<{ name: string }>()
    expect(stored?.name).toBe('Juancito')
  })

  it('un invitado queda con el nombre con que lo anotaron', async () => {
    const tolo = { id: 'inv1', name: 'Tolo', guest: true }
    const response = await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({ teams: { nos: [juan, pedro], ellos: [luis, tolo] } }),
    )

    expect(response.status).toBe(201)
    const stored = await env.DB.prepare(
      "SELECT name FROM match_players WHERE member_id = 'inv1'",
    ).first<{ name: string }>()
    expect(stored?.name).toBe('Tolo')
  })

  it('responde 405 con un método que no corresponde', async () => {
    const response = await call(`/api/grupos/${code}/partidas`, {
      method: 'DELETE',
    })

    expect(response.status).toBe(405)
  })
})

describe('GET /api/grupos/:código/partidas', () => {
  it('devuelve las partidas del grupo, la más reciente primero', async () => {
    await post(`/api/grupos/${code}/partidas`, buildMatch({ id: 'p1' }))
    await post(
      `/api/grupos/${code}/partidas`,
      buildMatch({
        id: 'p2',
        playedAt: '2026-10-07T20:00:00.000Z',
        winner: 'ellos',
        scores: { nos: 12, ellos: 30 },
      }),
    )

    const response = await call(`/api/grupos/${code}/partidas`)
    const body = (await response.json()) as {
      matches: Array<{ id: string; teams: { nos: unknown[] } }>
    }

    expect(response.status).toBe(200)
    expect(body.matches.map((match) => match.id)).toEqual(['p2', 'p1'])
    expect(body.matches[0].teams.nos).toEqual([juan, pedro])
  })

  it('devuelve una lista vacía si todavía no hay partidas', async () => {
    const response = await call(`/api/grupos/${code}/partidas`)

    expect(await response.json()).toEqual({ matches: [] })
  })

  it('no mezcla las partidas de otros grupos', async () => {
    await post(`/api/grupos/${code}/partidas`, buildMatch())
    const other = (await (
      await post('/api/grupos', {
        id: 'g2',
        name: 'Otros',
        adminMemberId: 'x1',
        members: [{ id: 'x1', name: 'Rita' }],
      })
    ).json()) as { inviteCode: string }

    const body = (await (
      await call(`/api/grupos/${other.inviteCode}/partidas`)
    ).json()) as { matches: unknown[] }

    expect(body.matches).toEqual([])
  })

  it('responde 404 con un código que no existe', async () => {
    const response = await call(`/api/grupos/${'0'.repeat(32)}/partidas`)

    expect(response.status).toBe(404)
  })
})
