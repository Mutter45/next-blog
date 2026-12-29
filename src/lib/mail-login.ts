import { createHmac, randomInt, randomBytes, createHash } from 'node:crypto'
import { and, eq, lt, gt, lte, sql } from 'drizzle-orm'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { NextResponse, type NextRequest } from 'next/server.js'
import { z } from 'zod'
import { codes, mailUsers, quotas, sessions } from './community-schema'

export function mailEnabled() {
  const e = process.env
  return (
    !e.VERCEL &&
    (e.BLOG_ORIGIN === 'https://mutter.beauty' ||
      (e.NODE_ENV === 'development' &&
        /^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(e.BLOG_ORIGIN ?? ''))) &&
    !!e.RESEND_API_KEY &&
    !!e.BLOG_MAIL_FROM &&
    (e.BLOG_MAIL_KEY?.length ?? 0) >= 32
  )
}
const input = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  code: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
  name: z
    .string()
    .trim()
    .regex(/^[\p{L}\p{N}_-]{1,24}$/u)
    .optional(),
  lang: z.enum(['zh', 'en']).default('zh'),
})
const limited = new Error('quota')
export async function emailLogin(req: NextRequest, db: NodePgDatabase) {
  const reply = (status: number) =>
    NextResponse.json({ ok: status === 200 }, { status, headers: { 'Cache-Control': 'no-store' } })
  if (!mailEnabled() || req.method !== 'POST') return reply(404)
  if (req.headers.get('origin') !== process.env.BLOG_ORIGIN) return reply(403)
  if (
    req.headers.get('content-type')?.split(';')[0] !== 'application/json' ||
    Number(req.headers.get('content-length')) > 2048
  )
    return reply(400)
  const parsed = input.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return reply(400)
  const { email, code, name, lang } = parsed.data
  const mac = (s: string) =>
    createHmac('sha256', process.env.BLOG_MAIL_KEY!).update(s).digest('hex')
  const address = mac('email:' + email)
  if (!code) {
    const pin = randomInt(1000000).toString().padStart(6, '0')
    const now = Date.now()
    const ip = mac('ip:' + (req.headers.get('x-real-ip') || 'shared'))
    try {
      await db.transaction(async (tx) => {
        await tx.delete(quotas).where(lte(quotas.expires, new Date(now)))
        await tx.delete(codes).where(lte(codes.expires, new Date(now)))
        for (const [key, max, seconds] of [
          ['global', 80, 86400],
          ['ip:' + ip, 12, 3600],
          ['day:' + address, 8, 86400],
          ['cool:' + address, 1, 60],
        ] as const) {
          const accepted = await tx
            .insert(quotas)
            .values({ key, count: 1, expires: new Date(now + seconds * 1000) })
            .onConflictDoUpdate({
              target: quotas.key,
              set: { count: sql`${quotas.count}+1` },
              setWhere: lt(quotas.count, max),
            })
            .returning()
          if (!accepted.length) throw limited
        }
        const record = {
          address,
          digest: mac(address + ':' + pin),
          expires: new Date(now + 300000),
          attempts: 0,
        }
        await tx
          .insert(codes)
          .values(record)
          .onConflictDoUpdate({ target: codes.address, set: record })
      })
    } catch (e) {
      if (e === limited) return reply(429)
      throw e
    }
    const en = lang === 'en'
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.BLOG_MAIL_FROM,
        to: [email],
        subject: en ? 'Mutter sign-in code' : 'Mutter 登录验证码',
        text: en
          ? 'Your code is ' + pin + '. Valid for 5 minutes. Do not share it.'
          : '登录验证码为 ' + pin + '，5 分钟内有效，请勿转发。',
      }),
    })
    return reply(sent.ok ? 200 : 503)
  }
  const token = randomBytes(32).toString('base64url')
  const ok = await db.transaction(async (tx) => {
    const [attempt] = await tx
      .update(codes)
      .set({ attempts: sql`${codes.attempts}+1` })
      .where(and(eq(codes.address, address), gt(codes.expires, new Date()), lt(codes.attempts, 5)))
      .returning()
    if (!attempt || attempt.digest !== mac(address + ':' + code)) return false
    await tx.delete(codes).where(eq(codes.address, address))
    await tx
      .insert(mailUsers)
      .values({ address, name: name || 'Reader' })
      .onConflictDoNothing()
    const [user] = await tx.select().from(mailUsers).where(eq(mailUsers.address, address))
    // GitHub IDs are positive. Reserve negative IDs for email identities.
    await tx.delete(sessions).where(lte(sessions.expires, new Date()))
    await tx.insert(sessions).values({
      token: createHash('sha256').update(token).digest('base64url'),
      uid: -user.id,
      login: '~' + user.name + '#' + user.id,
      expires: new Date(Date.now() + 604800000),
    })
    return true
  })
  if (!ok) return reply(401)
  const res = reply(200)
  res.cookies.set('blog_session', token, {
    httpOnly: true,
    secure: process.env.BLOG_ORIGIN?.startsWith('https://'),
    sameSite: 'lax',
    path: '/',
    maxAge: 604800,
  })
  return res
}
