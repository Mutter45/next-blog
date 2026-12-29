'use client'
import { useState, useEffect } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Heart } from 'lucide-react'

type Thread = {
  auth: boolean
  login: string | null
  likes: number
  liked: boolean
  more: boolean
  comments: { id: number; login: string; body: string; created: string }[]
}
const button =
  'rounded-full bg-muted px-4 py-2 text-sm font-medium hover:text-primary disabled:opacity-60'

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
                <span className="break-all">@{data.login}</span>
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
          ) : data.auth ? (
            <a
              className="inline-block rounded-full bg-primary text-primary-foreground px-5 py-3 text-sm font-semibold"
              href={endpoint + '&login=' + locale}
            >
              {t('login')}
            </a>
          ) : (
            <p className="text-secondary">{t('readonly')}</p>
          )}
          {data.comments.length === 0 && <p className="text-secondary">{t('empty')}</p>}
          <ol aria-live="polite">
            {data.comments.map((c) => (
              <li className="border-t border-border py-4" key={c.id}>
                <div className="flex flex-wrap gap-2 items-center justify-between">
                  <strong className="break-all">@{c.login}</strong>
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
