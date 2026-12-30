import { createHmac, randomInt, randomBytes, createHash } from 'node:crypto'
import { and, eq, lt, gt, lte, sql } from 'drizzle-orm'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { NextResponse, type NextRequest } from 'next/server.js'
import { z } from 'zod'
import enMessages from '../../messages/en.json'
import zhMessages from '../../messages/zh.json'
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

export function mailUiPreviewEnabled() {
  const e = process.env
  return (
    !e.VERCEL &&
    e.NODE_ENV === 'development' &&
    e.BLOG_MAIL_UI_PREVIEW === '1' &&
    /^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(e.BLOG_ORIGIN ?? '')
  )
}
const input = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  code: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
  lang: z.enum(['zh', 'en']).default('zh'),
})
const limited = new Error('quota')

function randomNickname(lang: 'zh' | 'en') {
  const choices =
    lang === 'en' ? enMessages.community.generatedNames : zhMessages.community.generatedNames
  return choices[randomInt(choices.length)] + randomInt(10, 100).toString()
}

function emailHtml(pin: string, lang: 'zh' | 'en') {
  const copy = lang === 'en' ? enMessages.mail : zhMessages.mail
  return `<!doctype html>
<html lang="${lang === 'en' ? 'en' : 'zh-CN'}">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f5f2f6;color:#292532;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Microsoft YaHei',sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${copy.preheader}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f2f6;padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid #eee8f0;border-radius:24px;overflow:hidden;">
          <tr><td style="padding:30px 32px 10px;">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
              <td align="center" valign="middle" width="42" height="42" style="width:42px;height:42px;border-radius:14px;background:#ff75a7;color:#ffffff;font-size:21px;font-weight:800;">M</td>
              <td style="padding-left:12px;color:#25212b;font-size:20px;font-weight:750;letter-spacing:.02em;">Mutter</td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:24px 32px 34px;">
            <p style="margin:0 0 10px;color:#a14e75;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;">${copy.secureLabel}</p>
            <h1 style="margin:0 0 14px;color:#25212b;font-size:26px;line-height:1.35;font-weight:750;">${copy.heading}</h1>
            <p style="margin:0;color:#686273;font-size:15px;line-height:1.8;">${copy.intro}</p>
            <div style="margin:24px 0 16px;padding:22px 12px;border:1px solid #f2d9e4;border-radius:18px;background:#fff7fa;text-align:center;">
              <div style="color:#8b7180;font-size:11px;font-weight:700;letter-spacing:.16em;">${copy.codeLabel}</div>
              <div style="margin-top:10px;color:#292532;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:34px;font-weight:750;letter-spacing:.28em;">${pin}</div>
            </div>
            <p style="margin:0;color:#a14e75;font-size:14px;font-weight:650;line-height:1.7;">${copy.expiry}</p>
            <div style="height:1px;margin:24px 0;background:#eee9ef;"></div>
            <p style="margin:0;color:#777281;font-size:13px;line-height:1.8;">${copy.safety}</p>
          </td></tr>
        </table>
        <p style="margin:18px 8px 0;color:#948d9b;font-size:12px;line-height:1.6;">Mutter · ${copy.tagline}</p>
      </td></tr>
    </table>
  </body>
</html>`
}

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
  const { email, code, lang } = parsed.data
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
    const configuredFrom = process.env.BLOG_MAIL_FROM!.trim()
    const fromAddress = configuredFrom.match(/<([^<>]+)>/)?.[1] ?? configuredFrom
    const senderName =
      process.env.BLOG_ORIGIN === 'https://mutter.beauty' ? 'Mutter Blog' : 'Mutter_blog'
    const from = `${senderName} <${fromAddress}>`
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: (lang === 'en' ? enMessages.mail : zhMessages.mail).subject,
        html: emailHtml(pin, lang),
        text: (lang === 'en' ? enMessages.mail : zhMessages.mail).plainText.replace('{pin}', pin),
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
      .values({ address, name: randomNickname(lang) })
      .onConflictDoNothing()
    let [user] = await tx.select().from(mailUsers).where(eq(mailUsers.address, address))
    if (user.name === 'Reader') {
      await tx
        .update(mailUsers)
        .set({ name: randomNickname(lang) })
        .where(and(eq(mailUsers.id, user.id), eq(mailUsers.name, 'Reader')))
      ;[user] = await tx.select().from(mailUsers).where(eq(mailUsers.address, address))
    }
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
