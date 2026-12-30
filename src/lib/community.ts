import { emailLogin, mailEnabled, mailUiPreviewEnabled } from './mail-login'
import { drizzle } from 'drizzle-orm/node-postgres'
import { and, desc, eq, gt, lt, lte } from 'drizzle-orm'
import { sessions, comments, likes, limits } from './community-schema'
import { Pool } from 'pg'
import { randomBytes, createHash } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server.js'
import { z } from 'zod'
import { communityDatabaseUrl } from './community-env'

const nonce = () => randomBytes(32).toString('base64url')
const hash = (value: string) => createHash('sha256').update(value).digest('base64url')
const lifetime = 7 * 86400
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } })
const error = (status: number) => json({ error: status }, status)

let pool: Pool | undefined
function database(connectionString: string) {
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 4000,
      statement_timeout: 5000,
      allowExitOnIdle: true,
    })
    pool.on('error', () => console.error('Community database connection lost'))
  }
  return drizzle(pool)
}

async function github(
  code: string,
  verifier: string,
  redirect_uri: string,
  client_id: string,
  client_secret: string,
) {
  const options = {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  } as const
  const token = await fetch('https://github.com/login/oauth/access_token', {
    ...options,
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: new URLSearchParams({
      client_id,
      client_secret,
      code,
      redirect_uri,
      code_verifier: verifier,
    }),
  })
  if (!token.ok) throw Error()
  const access = z
    .string()
    .min(1)
    .parse((await token.json()).access_token)
  const user = await fetch('https://api.github.com/user', {
    ...options,
    headers: { Authorization: 'Bearer ' + access, 'User-Agent': 'Mutter-blog' },
  })
  if (!user.ok) throw Error()
  return z
    .object({ id: z.number().int().positive(), login: z.string().min(1) })
    .parse(await user.json())
}

const action = z.discriminatedUnion('type', [
  z.object({ type: z.literal('like'), liked: z.boolean() }),
  z.object({ type: z.literal('comment'), body: z.string().trim().min(1).max(1000) }),
  z.object({ type: z.literal('logout') }),
])

export async function community(req: NextRequest, slugs: string[]) {
  try {
    const { BLOG_ORIGIN: origin, BLOG_GITHUB_ID: id, BLOG_GITHUB_SECRET: secret } = process.env
    const url = communityDatabaseUrl(process.env)
    const secure = origin?.startsWith('https://')
    if (
      !origin ||
      !url ||
      new URL(origin).origin !== origin ||
      (!secure && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    )
      return error(503)
    const query = req.nextUrl.searchParams
    const cookie = { httpOnly: true, secure, sameSite: 'lax', path: '/' } as const
    const callback = origin + '/api/community'
    const auth = Boolean(id && secret)
    const redirect = (target: string) => {
      const response = NextResponse.redirect(target, 303)
      response.headers.set('Cache-Control', 'no-store')
      response.headers.set('Referrer-Policy', 'no-referrer')
      return response
    }
    if (req.method === 'GET' && query.has('state')) {
      const [state, verifier, locale, post] = req.cookies.get('blog_flow')?.value.split('.') ?? []
      if (
        !id ||
        !secret ||
        !state ||
        !verifier ||
        state !== query.get('state') ||
        !['zh', 'en'].includes(locale) ||
        !slugs.includes(post)
      )
        return error(400)
      const back = origin + '/' + locale + '/blog/' + post
      const failure = redirect(back + '?login=failed#community')
      failure.cookies.set('blog_flow', '', { ...cookie, maxAge: 0 })
      try {
        const code = query.get('code')
        if (!code) return failure
        const user = await github(code, verifier, callback, id, secret)
        const token = nonce()
        const db = database(url)
        await db.delete(sessions).where(lte(sessions.expires, new Date()))
        await db.insert(sessions).values({
          token: hash(token),
          uid: user.id,
          login: user.login,
          expires: new Date(Date.now() + lifetime * 1000),
        })
        const response = redirect(back + '#community')
        response.cookies.set('blog_flow', '', { ...cookie, maxAge: 0 })
        response.cookies.set('blog_session', token, { ...cookie, maxAge: lifetime })
        return response
      } catch {
        return failure
      }
    }
    const slug = query.get('slug') ?? ''
    if (!slugs.includes(slug)) return error(404)
    if (req.method === 'GET' && query.has('login')) {
      if (!id || !secret) return error(503)
      const locale = query.get('login') === 'en' ? 'en' : 'zh'
      const state = nonce(),
        verifier = nonce()
      const params = new URLSearchParams({
        client_id: id,
        redirect_uri: callback,
        state,
        code_challenge: hash(verifier),
        code_challenge_method: 'S256',
      })
      const response = redirect('https://github.com/login/oauth/authorize?' + params)
      response.cookies.set('blog_flow', [state, verifier, locale, slug].join('.'), {
        ...cookie,
        maxAge: 600,
      })
      return response
    }
    const before = Number(query.get('before') || Number.MAX_SAFE_INTEGER)
    if (!Number.isSafeInteger(before) || before < 1) return error(400)
    const write = req.method === 'POST'
    if (write && req.headers.get('origin') !== origin) return error(403)
    const db = database(url)
    if (query.has('email')) return await emailLogin(req, db)
    const token = hash(req.cookies.get('blog_session')?.value ?? '')
    const [user] = await db
      .select()
      .from(sessions)
      .where(and(eq(sessions.token, token), gt(sessions.expires, new Date())))
    if (write) {
      if (!user) return error(401)
      if (req.headers.get('content-type')?.split(';')[0] !== 'application/json') return error(415)
      if (Number(req.headers.get('content-length')) > 8192) return error(413)
      const parsed = action.safeParse(await req.json().catch(() => null))
      if (!parsed.success) return error(400)
      const input = parsed.data
      if (input.type === 'logout') {
        await db.delete(sessions).where(eq(sessions.token, token))
        const response = json({ ok: true })
        response.cookies.set('blog_session', '', { ...cookie, maxAge: 0 })
        return response
      }
      if (input.type === 'like') {
        if (input.liked)
          await db.insert(likes).values({ slug, uid: user.uid }).onConflictDoNothing()
        else await db.delete(likes).where(and(eq(likes.slug, slug), eq(likes.uid, user.uid)))
      } else {
        const posted = await db.transaction(async (tx) => {
          const lastPost = new Date()
          const [allowed] = await tx
            .insert(limits)
            .values({ uid: user.uid, lastPost })
            .onConflictDoUpdate({
              target: limits.uid,
              set: { lastPost },
              setWhere: lte(limits.lastPost, new Date(lastPost.getTime() - 10000)),
            })
            .returning()
          if (!allowed) return false
          await tx
            .insert(comments)
            .values({ slug, uid: user.uid, login: user.login, body: input.body })
          return true
        })
        if (!posted) return error(429)
      }
    }
    const [total, liked, rows] = await Promise.all([
      db.$count(likes, eq(likes.slug, slug)),
      user ? db.$count(likes, and(eq(likes.slug, slug), eq(likes.uid, user.uid))) : 0,
      db
        .select({
          id: comments.id,
          login: comments.login,
          body: comments.body,
          created: comments.created,
        })
        .from(comments)
        .where(and(eq(comments.slug, slug), lt(comments.id, before)))
        .orderBy(desc(comments.id))
        .limit(21),
    ])
    return json({
      auth,
      emailAuth: mailEnabled() || mailUiPreviewEnabled(),
      emailPreview: !mailEnabled() && mailUiPreviewEnabled(),
      login: user?.login ?? null,
      likes: total,
      liked: Boolean(liked),
      comments: rows.slice(0, 20),
      more: rows.length > 20,
    })
  } catch {
    return error(503)
  }
}
