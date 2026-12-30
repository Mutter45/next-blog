'use client'
import { useState, useEffect } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import EmailLogin from './EmailLogin'
import Image from 'next/image'
import { Heart } from 'lucide-react'

type Thread = {
  auth: boolean
  emailAuth: boolean
  emailPreview: boolean
  login: string | null
  likes: number
  liked: boolean
  more: boolean
  comments: { id: number; login: string; body: string; created: string }[]
}
const button =
  'rounded-full bg-muted px-4 py-2 text-sm font-medium hover:text-primary disabled:opacity-60'

function mailAvatar(login: string) {
  const avatars = ['🐻', '🐰', '🦊', '🐼', '🐱', '🦦', '🐹', '🐸']
  let hash = 2166136261
  for (const char of login) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0
  return avatars[hash % avatars.length]
}

function Profile({ login }: { login: string }) {
  const [broken, setBroken] = useState(false)
  if (login.startsWith('~'))
    return (
      <span className="inline-flex min-w-0 items-center gap-2 break-all font-semibold">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xl ring-1 ring-border"
        >
          {mailAvatar(login)}
        </span>
        <span>{login.slice(1)}</span>
      </span>
    )
  const url = 'https://github.com/' + encodeURIComponent(login)
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-w-0 items-center gap-2 font-semibold hover:text-primary hover:underline"
    >
      <span
        className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-primary ring-1 ring-border"
        aria-hidden="true"
      >
        {broken ? (
          login.charAt(0).toUpperCase()
        ) : (
          <Image
            unoptimized
            src={url + '.png?size=80'}
            alt=""
            width={36}
            height={36}
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
          />
        )}
      </span>
      <span className="break-all">@{login}</span>
    </a>
  )
}

function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9999'
  document.body.append(layer)
  const colors = ['#ff629c', '#ffc83d', '#52d6bb', '#ac84ff', '#52baff', '#ff8555']
  for (let i = 0; i < (innerWidth < 600 ? 76 : 144); i++) {
    const bit = document.createElement('i'),
      side = i % 2 ? 1 : -1
    bit.style.cssText =
      'position:absolute;left:' +
      (side === 1 ? 8 : 92) +
      '%;bottom:12%;width:9px;height:15px;border-radius:' +
      (i % 3 ? '2px' : '50%') +
      ';background:' +
      colors[Math.floor(Math.random() * colors.length)]
    layer.append(bit)
    const dx = side * (0.05 + Math.random() * 0.94) * innerWidth,
      h = (0.38 + Math.random() * 0.68) * innerHeight,
      spin = 360 + Math.random() * 900
    bit.animate(
      Array.from({ length: 31 }, (_, j) => {
        const t = j / 30
        return {
          transform:
            'translate(' +
            dx * (1 - Math.pow(1 - t, 2)) +
            'px,' +
            (4 * h * t * (t - 1) + innerHeight * 0.17 * t) +
            'px) rotate(' +
            spin * t +
            'deg) rotateY(' +
            spin * 2 * t +
            'deg)',
          opacity: Math.min(1, (1 - t) * 5),
        }
      }),
      { duration: 1500 + Math.random() * 700, delay: Math.random() * 180, fill: 'both' },
    )
  }
  window.setTimeout(() => layer.remove(), 2450)
}

export default function Community({ slug }: { slug: string }) {
  const t = useTranslations('community')
  const locale = useLocale()
  const endpoint = '/api/community?slug=' + encodeURIComponent(slug)
  const [data, setData] = useState<Thread>()
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    fetch(endpoint, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error()
        const thread = await r.json()
        if (!controller.signal.aborted) {
          setData(thread)
          if (new URLSearchParams(location.search).get('login') === 'failed') setError('failed')
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('offline')
      })
    return () => controller.abort()
  }, [endpoint])
  useEffect(() => {
    if (!data || busy) return
    const controller = new AbortController()
    let pending = false
    const timer = window.setInterval(async () => {
      const rect = document.getElementById('community')?.getBoundingClientRect()
      if (pending || document.hidden || !rect || rect.top > innerHeight || rect.bottom < 0) return
      pending = true
      try {
        const r = await fetch(endpoint, { signal: controller.signal })
        if (!r.ok) return
        const next: Thread = await r.json()
        if (controller.signal.aborted) return
        const latest = data.comments[0]?.id ?? 0
        const incoming = next.comments.filter((c) => c.id > latest)
        if (!incoming.length) return
        if (next.comments.some((c) => c.id === latest)) {
          next.comments = [...incoming, ...data.comments]
          next.more = data.more
        }
        setData(next)
        if (incoming.some((c) => c.login !== data.login)) celebrate()
      } catch {
        /* Keep the current thread during transient network failures. */
      } finally {
        pending = false
      }
    }, 20000)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [busy, data, endpoint])
  async function update(type: 'comment' | 'like' | 'logout' | 'more') {
    if (!data || busy) return
    setBusy(true)
    setError('')
    try {
      const more = type === 'more'
      const r = more
        ? await fetch(endpoint + '&before=' + data.comments.at(-1)?.id)
        : await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, body: draft.trim(), liked: !data.liked }),
          })
      if (r.status === 401 || (type === 'logout' && r.ok)) {
        setData({ ...data, login: null, liked: false })
        if (!r.ok) setError('expired')
        else setDraft('')
        return
      }
      if (!r.ok) {
        setError(r.status === 429 ? 'slow' : 'failed')
        return
      }
      const next: Thread = await r.json()
      if (more) next.comments = [...data.comments, ...next.comments]
      setData(next)
      if (type === 'comment') setDraft('')
      if (type === 'comment' || (type === 'like' && !data.liked && next.liked)) celebrate()
    } catch {
      setError('failed')
    } finally {
      setBusy(false)
    }
  }
  return (
    <section
      id="community"
      className="scroll-mt-24 rounded-2xl bg-panel p-4 shadow-panel sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('title')}</h2>
        {data && (
          <button
            className={button + ' flex items-center gap-2 aria-pressed:text-primary'}
            disabled={busy || !data.login}
            aria-pressed={data.liked}
            onClick={() => update('like')}
          >
            <Heart size={18} fill={data.liked ? 'currentColor' : 'none'} />
            {t(data.liked ? 'liked' : 'like')} · {data.likes}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-secondary">
          {t(error)}
        </p>
      )}
      {!data && !error && <p role="status">{t('loading')}</p>}
      {data && (
        <>
          {data.login ? (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                void update('comment')
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Profile key={data.login} login={data.login} />
                <button
                  className={button}
                  type="button"
                  disabled={busy}
                  onClick={() => update('logout')}
                >
                  {t('logout')}
                </button>
              </div>
              <textarea
                className="w-full rounded-xl border border-border bg-muted p-3 focus:outline-primary"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={busy}
                rows={3}
                maxLength={1000}
                aria-label={t('prompt')}
                placeholder={t('prompt')}
              />
              <div className="flex items-center justify-between">
                <small>{draft.length}/1000</small>
                <button
                  disabled={busy || !draft.trim()}
                  className="rounded-full bg-primary text-primary-foreground px-5 py-2 disabled:opacity-60"
                >
                  {t('send')}
                </button>
              </div>
            </form>
          ) : data.auth || data.emailAuth ? (
            <EmailLogin
              endpoint={endpoint}
              githubHref={endpoint + '&login=' + locale}
              githubAuth={data.auth}
              emailAuth={data.emailAuth}
              emailPreview={data.emailPreview}
            />
          ) : (
            <p className="text-secondary">{t('readonly')}</p>
          )}
          {data.comments.length === 0 && <p className="text-secondary">{t('empty')}</p>}
          <ol aria-live="polite">
            {data.comments.map((c) => (
              <li className="border-t border-border py-4" key={c.id}>
                <div className="flex flex-wrap gap-2 items-center justify-between">
                  <Profile login={c.login} />
                  <time className="text-sm text-secondary" dateTime={c.created}>
                    {new Date(c.created).toLocaleString(locale)}
                  </time>
                </div>
                <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{c.body}</p>
              </li>
            ))}
          </ol>
          {data.more && (
            <button className={button} disabled={busy} onClick={() => update('more')}>
              {t('more')}
            </button>
          )}
        </>
      )}
    </section>
  )
}
