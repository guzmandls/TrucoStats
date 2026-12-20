import { cleanup } from './cleanup'
import { appManifest, inviteManifest } from './manifest'
import { updateMyAvatar } from './accountAvatar'
import { memberProfile } from './profile'
import {
  createQuickMatch,
  deleteQuickMatch,
  listQuickMatches,
} from './quickMatches'
import { changePassword, changeUsername, deleteAccount } from './account'
import {
  createGroup,
  getGroupByInviteCode,
  listMyGroups,
  type Env,
} from './groups'
import { errorResponse, json } from './http'
import {
  confirmEmail,
  requestEmailChange,
  requestPasswordReset,
  resetPassword,
} from './recovery'
import {
  addMember,
  releaseMember,
  removeMember,
  renameGroup,
  setMemberAdmin,
} from './admin'
import { setAliases } from './aliases'
import { updateMember } from './members'
import { cancelMatch, restoreMatch } from './cancel'
import { matchHistory } from './history'
import { claimMember } from './claim'
import { joinGroup } from './join'
import { leaveGroup } from './leave'
import { listLive, publishLive, stopLive } from './live'
import { createMatch, listMatches } from './matches'
import { getShared, publishShared } from './sharedLive'
import { currentUser, login, logout, register } from './users'

const GROUP_BY_CODE = /^\/api\/grupos\/([0-9a-f]{32})$/
const MEMBER_OF_GROUP =
  /^\/api\/grupos\/([0-9a-f]{32})\/integrantes\/([^/]{1,100})$/
const MEMBERS_OF_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/integrantes$/
const MEMBER_PROFILE =
  /^\/api\/grupos\/([0-9a-f]{32})\/integrantes\/([^/]{1,100})\/perfil$/
const MEMBER_ACTION =
  /^\/api\/grupos\/([0-9a-f]{32})\/integrantes\/([^/]{1,100})\/(liberar|administrador|apodos)$/
const MATCHES_OF_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/partidas$/
const MATCH_ACTION =
  /^\/api\/grupos\/([0-9a-f]{32})\/partidas\/([^/]{1,100})\/(cancelar|restaurar)$/
const MATCH_HISTORY =
  /^\/api\/grupos\/([0-9a-f]{32})\/partidas\/([^/]{1,100})\/historial$/
const LIVES_OF_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/en-vivo$/
const LIVE_OF_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/en-vivo\/([^/]{1,100})$/
const CLAIM_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/reclamar$/
const LEAVE_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/salir$/
const JOIN_GROUP = /^\/api\/grupos\/([0-9a-f]{32})\/unirse$/
const INVITE_MANIFEST = /^\/api\/manifiesto\/([^/]{1,100})$/
const SHARED_LIVE = /^\/api\/en-vivo\/([0-9a-f]{32})$/
const QUICK_MATCH = /^\/api\/partidas-rapidas\/([^/]{1,100})$/

function isLocalHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    // Siempre por https: un pedido por http (sin cifrar) se manda a la misma
    // dirección con https antes de leer nada, así la sesión nunca viaja sin
    // cifrar. En la computadora (localhost) se usa http y se deja pasar.
    if (url.protocol === 'http:' && !isLocalHost(url.hostname)) {
      url.protocol = 'https:'
      return Response.redirect(url.toString(), 308)
    }
    const { pathname } = url

    if (pathname === '/api/salud') {
      return json({ estado: 'ok' })
    }

    if (pathname === '/manifest.webmanifest') {
      return appManifest()
    }
    const inviteManifestPath = INVITE_MANIFEST.exec(pathname)
    if (inviteManifestPath) {
      return inviteManifest(inviteManifestPath[1])
    }

    if (pathname === '/api/registro') {
      return request.method === 'POST'
        ? register(request, env)
        : errorResponse('Método no permitido', 405)
    }

    if (pathname === '/api/sesion') {
      if (request.method === 'POST') {
        return login(request, env)
      }
      if (request.method === 'DELETE') {
        return logout(request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    const emailRoutes: Record<
      string,
      (request: Request, env: Env) => Promise<Response>
    > = {
      '/api/recuperar': requestPasswordReset,
      '/api/restablecer': resetPassword,
      '/api/correo': requestEmailChange,
      '/api/correo/confirmar': confirmEmail,
      '/api/contrasena': changePassword,
      '/api/usuario': changeUsername,
      '/api/eliminar-cuenta': deleteAccount,
    }
    if (pathname in emailRoutes) {
      return request.method === 'POST'
        ? emailRoutes[pathname](request, env)
        : errorResponse('Método no permitido', 405)
    }

    if (pathname === '/api/yo') {
      return request.method === 'GET'
        ? currentUser(request, env)
        : errorResponse('Método no permitido', 405)
    }

    if (pathname === '/api/yo/foto') {
      return request.method === 'PUT'
        ? updateMyAvatar(request, env)
        : errorResponse('Método no permitido', 405)
    }

    if (pathname === '/api/partidas-rapidas') {
      if (request.method === 'GET') {
        return listQuickMatches(request, env)
      }
      if (request.method === 'POST') {
        return createQuickMatch(request, env)
      }
      return errorResponse('Método no permitido', 405)
    }
    const quickMatch = QUICK_MATCH.exec(pathname)
    if (quickMatch) {
      return request.method === 'DELETE'
        ? deleteQuickMatch(decodeURIComponent(quickMatch[1]), request, env)
        : errorResponse('Método no permitido', 405)
    }

    if (pathname === '/api/mis-grupos') {
      return request.method === 'GET'
        ? listMyGroups(request, env)
        : errorResponse('Método no permitido', 405)
    }

    if (pathname === '/api/grupos') {
      if (request.method !== 'POST') {
        return errorResponse('Método no permitido', 405)
      }
      return createGroup(request, env)
    }

    const byCode = GROUP_BY_CODE.exec(pathname)
    if (byCode) {
      if (request.method === 'GET') {
        return getGroupByInviteCode(byCode[1], request, env)
      }
      if (request.method === 'PATCH') {
        return renameGroup(byCode[1], request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    const matchesOfGroup = MATCHES_OF_GROUP.exec(pathname)
    if (matchesOfGroup) {
      if (request.method === 'POST') {
        return createMatch(matchesOfGroup[1], request, env)
      }
      if (request.method === 'GET') {
        return listMatches(matchesOfGroup[1], request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    const historyOfMatch = MATCH_HISTORY.exec(pathname)
    if (historyOfMatch) {
      return request.method === 'GET'
        ? matchHistory(
            historyOfMatch[1],
            decodeURIComponent(historyOfMatch[2]),
            request,
            env,
          )
        : errorResponse('Método no permitido', 405)
    }

    const matchAction = MATCH_ACTION.exec(pathname)
    if (matchAction) {
      if (request.method !== 'POST') {
        return errorResponse('Método no permitido', 405)
      }
      const [, code, matchId, action] = matchAction
      const id = decodeURIComponent(matchId)
      return action === 'cancelar'
        ? cancelMatch(code, id, request, env)
        : restoreMatch(code, id, request, env)
    }

    const livesOfGroup = LIVES_OF_GROUP.exec(pathname)
    if (livesOfGroup) {
      return request.method === 'GET'
        ? listLive(livesOfGroup[1], request, env)
        : errorResponse('Método no permitido', 405)
    }

    const liveOfGroup = LIVE_OF_GROUP.exec(pathname)
    if (liveOfGroup) {
      const id = decodeURIComponent(liveOfGroup[2])
      if (request.method === 'PUT') {
        return publishLive(liveOfGroup[1], id, request, env)
      }
      if (request.method === 'DELETE') {
        return stopLive(liveOfGroup[1], id, request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    const sharedLive = SHARED_LIVE.exec(pathname)
    if (sharedLive) {
      if (request.method === 'GET') {
        return getShared(sharedLive[1], env)
      }
      if (request.method === 'PUT') {
        return publishShared(sharedLive[1], request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    const claimOfGroup = CLAIM_GROUP.exec(pathname)
    if (claimOfGroup) {
      return request.method === 'POST'
        ? claimMember(claimOfGroup[1], request, env)
        : errorResponse('Método no permitido', 405)
    }

    const leaveOfGroup = LEAVE_GROUP.exec(pathname)
    if (leaveOfGroup) {
      return request.method === 'POST'
        ? leaveGroup(leaveOfGroup[1], request, env)
        : errorResponse('Método no permitido', 405)
    }

    const joinOfGroup = JOIN_GROUP.exec(pathname)
    if (joinOfGroup) {
      return request.method === 'POST'
        ? joinGroup(joinOfGroup[1], request, env)
        : errorResponse('Método no permitido', 405)
    }

    const membersOfGroup = MEMBERS_OF_GROUP.exec(pathname)
    if (membersOfGroup) {
      return request.method === 'POST'
        ? addMember(membersOfGroup[1], request, env)
        : errorResponse('Método no permitido', 405)
    }

    const profileOfMember = MEMBER_PROFILE.exec(pathname)
    if (profileOfMember) {
      return request.method === 'GET'
        ? memberProfile(
            profileOfMember[1],
            decodeURIComponent(profileOfMember[2]),
            request,
            env,
          )
        : errorResponse('Método no permitido', 405)
    }

    const memberAction = MEMBER_ACTION.exec(pathname)
    if (memberAction) {
      const [, code, memberId, action] = memberAction
      const id = decodeURIComponent(memberId)
      if (action === 'liberar' && request.method === 'POST') {
        return releaseMember(code, id, request, env)
      }
      if (action === 'apodos' && request.method === 'PUT') {
        return setAliases(code, id, request, env)
      }
      if (action === 'administrador' && request.method === 'PUT') {
        return setMemberAdmin(code, id, request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    const memberOfGroup = MEMBER_OF_GROUP.exec(pathname)
    if (memberOfGroup) {
      const code = memberOfGroup[1]
      const id = decodeURIComponent(memberOfGroup[2])
      if (request.method === 'PATCH') {
        return updateMember(code, id, request, env)
      }
      if (request.method === 'DELETE') {
        return removeMember(code, id, request, env)
      }
      return errorResponse('Método no permitido', 405)
    }

    return errorResponse('No encontrado', 404)
  },

  // Lo ejecuta Cloudflare solo, según el horario de "triggers" en wrangler.jsonc.
  async scheduled(
    _controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    ctx.waitUntil(cleanup(env))
  },
}
