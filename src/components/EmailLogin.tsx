'use client'
import { useState } from 'react'
import { useLocale } from 'next-intl'
export default function EmailLogin({ endpoint }: { endpoint: string }) {
  const en = useLocale() === 'en'
  const [sent, send] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const style =
    'min-w-0 w-full rounded-xl border border-border bg-muted px-3 py-2 focus:outline-primary'
  return (
    <details className="mt-4 text-sm">
      <summary className="inline-flex cursor-pointer list-none rounded-full bg-muted px-5 py-3 text-sm font-semibold hover:text-primary">
        {en ? 'Sign in with email' : '用邮箱验证码登录'}
      </summary>
      <form
        className="mt-3 grid max-w-md gap-3"
        onSubmit={async (e) => {
          e.preventDefault()
          if (busy) return
          const form = new FormData(e.currentTarget)
          setBusy(true)
          setMsg('')
          try {
            const r = await fetch(endpoint + '&email=1', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: form.get('email'),
                code: sent ? form.get('code') : undefined,
                name: form.get('name') || undefined,
                lang: en ? 'en' : 'zh',
              }),
            })
            if (r.ok) {
              if (sent) {
                location.reload()
                return
              }
              send(true)
              setMsg(
                en
                  ? 'Check your inbox. Code expires in 5 minutes.'
                  : '验证码已发送，5 分钟内有效。',
              )
            } else if (r.status === 429)
              setMsg(en ? 'Request limit reached. Try later.' : '请求次数已达上限，请稍后再试。')
            else if (r.status === 401)
              setMsg(en ? 'Invalid or expired code.' : '验证码错误或已失效。')
            else throw Error()
          } catch {
            setMsg(
              en ? 'Email sign-in unavailable. Try GitHub.' : '邮箱登录暂不可用，请尝试 GitHub。',
            )
          } finally {
            setBusy(false)
          }
        }}
      >
        <p className="text-secondary">
          {en
            ? 'Resend processes your email and code outside China. Your address stays private.'
            : '验证码由境外服务 Resend 发送，邮箱地址和验证码将交由其处理。邮箱地址不会公开。'}
        </p>
        <input
          className={style}
          name="email"
          type="email"
          required
          readOnly={sent || busy}
          autoComplete="email"
          aria-label={en ? 'Email' : '邮箱'}
          placeholder="you@example.com"
        />
        {sent && (
          <>
            <input
              className={style}
              name="code"
              required
              pattern="[0-9]{6}"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder={en ? '6-digit code' : '6 位验证码'}
              aria-label={en ? 'Code' : '验证码'}
            />
            <input
              className={style}
              name="name"
              maxLength={24}
              pattern="[\p{L}\p{N}_\-]{1,24}"
              placeholder={
                en
                  ? 'First sign-in nickname (optional)'
                  : '首次登录昵称（可选，限文字、数字、下划线、短横线）'
              }
              aria-label={en ? 'Nickname' : '昵称'}
            />
          </>
        )}
        {msg && <p role="status">{msg}</p>}
        <div className="flex flex-wrap gap-3">
          <button
            disabled={busy}
            className="rounded-full bg-primary px-5 py-2 font-medium text-primary-foreground disabled:opacity-60"
          >
            {busy ? '…' : sent ? (en ? 'Sign in' : '验证登录') : en ? 'Send code' : '发送验证码'}
          </button>
          {sent && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                send(false)
                setMsg('')
              }}
            >
              {en ? 'Change email or resend' : '更换邮箱或重新发送'}
            </button>
          )}
        </div>
      </form>
    </details>
  )
}
