// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { cleanup } from './cleanup'
import type { Env } from './groups'
import { createTestDb } from './testDb'

let env: Env
const NOW = Date.parse('2026-12-20T12:00:00.000Z')
const HOUR = 60 * 60 * 1000

function at(offsetMs: number): string {
  return new Date(NOW + offsetMs).toISOString()
}

async function run(sql: string, ...params: Array<string | null>) {
  await env.DB.prepare(sql)
    .bind(...params)
    .run()
}

async function ids(table: string, column: string): Promise<string[]> {
  const { results } = await env.DB.prepare(
    `SELECT ${column} AS id FROM ${table} ORDER BY ${column}`,
  ).all<{ id: string }>()
  return results.map((row) => row.id)
}

beforeEach(async () => {
  env = { DB: createTestDb() }
  await run(
    "INSERT INTO users (id, username, name, created_at) VALUES ('u1', 'juan', 'Juan', ?)",
    at(-100 * HOUR),
  )
  await run(
    "INSERT INTO groups (id, name, admin_member_id, created_at) VALUES ('g1', 'Los pibes', 'm1', ?)",
    at(-100 * HOUR),
  )
})

describe('limpieza diaria', () => {
  it('borra las sesiones y los enlaces de correo vencidos, y deja los vigentes', async () => {
    for (const [id, expires] of [
      ['vencida', at(-HOUR)],
      ['vigente', at(HOUR)],
    ]) {
      await run(
        "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, 'u1', ?, ?)",
        id,
        at(-90 * 24 * HOUR),
        expires,
      )
      await run(
        "INSERT INTO email_tokens (token_hash, user_id, purpose, created_at, expires_at) VALUES (?, 'u1', 'reset', ?, ?)",
        id,
        at(-2 * HOUR),
        expires,
      )
    }

    await cleanup(env, NOW)

    expect(await ids('sessions', 'token_hash')).toEqual(['vigente'])
    expect(await ids('email_tokens', 'token_hash')).toEqual(['vigente'])
  })

  it('borra los intentos fallidos viejos, pero no los recientes ni los que siguen bloqueando', async () => {
    for (const [key, first, locked] of [
      ['viejo', at(-3 * HOUR), null],
      ['viejo-desbloqueado', at(-3 * HOUR), at(-2 * HOUR)],
      ['reciente', at(-10 * 60 * 1000), null],
      ['bloqueado', at(-3 * HOUR), at(HOUR)],
    ]) {
      await run(
        'INSERT INTO attempts (key, failures, first_at, locked_until) VALUES (?, 3, ?, ?)',
        key,
        first,
        locked,
      )
    }

    await cleanup(env, NOW)

    expect(await ids('attempts', 'key')).toEqual(['bloqueado', 'reciente'])
  })

  it('borra las partidas en vivo abandonadas y las terminadas hace rato, de cualquier grupo o cuenta', async () => {
    const lives: Array<[string, string, string, string | null]> = [
      ['abandonada', 'live', at(-13 * HOUR), null],
      ['jugandose', 'live', at(-HOUR), null],
      ['terminada-vieja', 'finished', at(-3 * HOUR), at(-2 * HOUR)],
      ['terminada-recien', 'canceled', at(-HOUR), at(-10 * 60 * 1000)],
    ]
    for (const [id, status, updated, ended] of lives) {
      await run(
        "INSERT INTO live_matches (id, group_id, state, started_at, updated_at, status, ended_at) VALUES (?, 'g1', '{}', ?, ?, ?, ?)",
        id,
        at(-14 * HOUR),
        updated,
        status,
        ended,
      )
      await run(
        "INSERT INTO shared_lives (id, user_id, state, started_at, updated_at, status, ended_at) VALUES (?, 'u1', '{}', ?, ?, ?, ?)",
        id,
        at(-14 * HOUR),
        updated,
        status,
        ended,
      )
    }

    await cleanup(env, NOW)

    expect(await ids('live_matches', 'id')).toEqual([
      'jugandose',
      'terminada-recien',
    ])
    expect(await ids('shared_lives', 'id')).toEqual([
      'jugandose',
      'terminada-recien',
    ])
  })
})
