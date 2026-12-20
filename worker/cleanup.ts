import { IP_LIMIT, SIGNUP_LIMIT, USER_LIMIT } from './attempts'
import type { Env } from './groups'
import { ENDED_VISIBLE_MS, LIVE_TTL_MS } from './live'

// Los intentos fallidos dejan de importar cuando pasó la ventana más larga.
const ATTEMPTS_WINDOW_MS = Math.max(
  USER_LIMIT.windowMs,
  IP_LIMIT.windowMs,
  SIGNUP_LIMIT.windowMs,
)

// Borra lo que ya no sirve: sesiones y enlaces de correo vencidos, intentos
// fallidos que ya no bloquean y partidas en vivo abandonadas o terminadas hace
// rato (de cualquier grupo o cuenta, aunque no vuelvan a usar la app). La
// ejecuta Cloudflare una vez por día (Cron Trigger, ver wrangler.jsonc).
export async function cleanup(env: Env, now = Date.now()): Promise<void> {
  const nowIso = new Date(now).toISOString()
  const attemptsCutoff = new Date(now - ATTEMPTS_WINDOW_MS).toISOString()
  const liveCutoff = new Date(now - LIVE_TTL_MS).toISOString()
  const endedCutoff = new Date(now - ENDED_VISIBLE_MS).toISOString()
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(nowIso),
    env.DB.prepare('DELETE FROM email_tokens WHERE expires_at <= ?').bind(
      nowIso,
    ),
    env.DB.prepare(
      'DELETE FROM attempts WHERE first_at < ? AND (locked_until IS NULL OR locked_until <= ?)',
    ).bind(attemptsCutoff, nowIso),
    ...['live_matches', 'shared_lives'].map((table) =>
      env.DB.prepare(
        `DELETE FROM ${table} WHERE
           (status = 'live' AND updated_at < ?) OR (status <> 'live' AND ended_at < ?)`,
      ).bind(liveCutoff, endedCutoff),
    ),
  ])
}
