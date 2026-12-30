'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { Mail, X } from 'lucide-react'

const rememberedEmailKey = 'mutter.login.email'

function GitHubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
      <path d="M12 .5A11.5 11.5 0 0 0 8.36 22.91c.58.11.79-.25.79-.56v-2.16c-3.2.7-3.87-1.35-3.87-1.35-.53-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.2-3.1-.12-.3-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.6.23 2.78.11 3.08.75.81 1.2 1.84 1.2 3.1 0 4.43-2.69 5.4-5.25 5.69.42.36.78 1.07.78 2.16v3.2c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

export default function EmailLogin({
  endpoint,
  githubHref,
  githubAuth,
  emailAuth,
  emailPreview,
}: {
  endpoint: string
  githubHref: string
  githubAuth: boolean
  emailAuth: boolean
  emailPreview: boolean
}) {
  const en = useLocale() === 'en'
  const t = useTranslations('community')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [rememberEmail, setRememberEmail] = useState(true)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(rememberedEmailKey)
      if (saved) {
        const timer = window.setTimeout(() => {
          setEmail(saved)
          setRememberEmail(true)
        }, 0)
        return () => window.clearTimeout(timer)
      }
    } catch {
      // Browser storage is optional.
    }
  }, [])

  function saveEmailPreference(shouldRemember: boolean, value = email) {
    try {
      if (shouldRemember && value.trim()) {
        window.localStorage.setItem(rememberedEmailKey, value.trim().toLowerCase())
      } else {
        window.localStorage.removeItem(rememberedEmailKey)
      }
    } catch {
      // Browser privacy settings may disable local storage.
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMsg('')
    try {
      const response = await fetch(endpoint + '&email=1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          code: sent ? code : undefined,
          lang: en ? 'en' : 'zh',
        }),
      })
      if (response.ok) {
        saveEmailPreference(rememberEmail)
        if (sent) {
          location.reload()
          return
        }
        setSent(true)
        setMsg(t('codeSent'))
      } else if (response.status === 429) {
        setMsg(t('requestLimit'))
      } else if (response.status === 401) {
        setMsg(t('invalidCode'))
      } else {
        setMsg(t('emailUnavailable'))
      }
    } catch {
      setMsg(t('emailUnavailable'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {t('login')}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="mutter-login-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
        className="mutter-login-dialog fixed left-1/2 top-1/2 m-0 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-3xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/50"
      >
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            aria-label={t('closeLogin')}
            onClick={() => dialogRef.current?.close()}
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-secondary transition hover:bg-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X aria-hidden="true" size={18} />
          </button>
          <header className="mb-6 flex items-center gap-3 pr-10">
            <Image
              src="/mutter-icon.svg"
              alt=""
              width={44}
              height={44}
              className="size-11 shrink-0 rounded-2xl"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Mutter
              </p>
              <h2 id="mutter-login-title" className="mt-1 text-xl font-bold">
                {emailAuth ? t('emailLogin') : t('githubLogin')}
              </h2>
            </div>
          </header>

          {emailAuth ? (
            <>
              <p className="mb-5 text-sm leading-6 text-secondary">{t('emailIntro')}</p>
              {emailPreview && (
                <p className="mb-4 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2.5 text-sm leading-6">
                  {t('emailPreview')}
                </p>
              )}
              <form className="grid gap-4" onSubmit={submit}>
                <label className="grid gap-2 text-sm font-semibold" htmlFor="mutter-email">
                  <span className="flex items-center gap-2">
                    <Mail aria-hidden="true" size={16} className="text-primary" />
                    {t('emailAddress')}
                  </span>
                  <input
                    id="mutter-email"
                    className="min-h-12 w-full rounded-xl border border-border bg-muted/55 px-4 text-base outline-none transition placeholder:text-secondary/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10"
                    name="email"
                    type="email"
                    required
                    readOnly={sent || busy}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t('emailPlaceholder')}
                  />
                </label>
                {!sent && (
                  <label className="flex items-start gap-2.5 rounded-xl border border-border/70 px-3 py-2.5 text-sm text-secondary">
                    <input
                      type="checkbox"
                      className="mt-1 accent-primary"
                      checked={rememberEmail}
                      onChange={(event) => {
                        setRememberEmail(event.target.checked)
                        if (!event.target.checked) saveEmailPreference(false)
                      }}
                    />
                    <span>
                      <span className="font-medium text-foreground">{t('rememberEmail')}</span>
                      <span className="mt-0.5 block text-xs leading-5">
                        {t('rememberEmailHint')}
                      </span>
                    </span>
                  </label>
                )}
                {sent && (
                  <>
                    <label className="grid gap-2 text-sm font-semibold" htmlFor="mutter-code">
                      {t('verificationCode')}
                      <input
                        id="mutter-code"
                        className="min-h-12 w-full rounded-xl border border-border bg-muted/55 px-4 text-center font-mono text-xl tracking-[0.45em] outline-none transition focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10"
                        name="code"
                        required
                        pattern="[0-9]{6}"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={code}
                        onChange={(event) =>
                          setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                        placeholder={t('codePlaceholder')}
                      />
                    </label>
                    <p className="rounded-xl bg-muted/70 px-3 py-2 text-sm leading-6 text-secondary">
                      {t('nicknameAuto')}
                    </p>
                  </>
                )}
                <p className="text-xs leading-5 text-secondary">{t('emailPrivacy')}</p>
                {msg && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="rounded-xl bg-primary/10 px-3 py-2 text-sm text-foreground"
                  >
                    {msg}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    disabled={busy || !email.trim() || (sent && code.length !== 6)}
                    className="min-h-11 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground shadow-sm transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
                  >
                    {busy ? '…' : sent ? t('verifyLogin') : t('sendCode')}
                  </button>
                  {sent && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setSent(false)
                        setCode('')
                        setMsg('')
                      }}
                      className="text-sm font-medium text-secondary transition hover:text-primary disabled:opacity-60"
                    >
                      {t('changeEmail')}
                    </button>
                  )}
                </div>
              </form>

              {githubAuth && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="mb-3 text-center text-xs font-medium uppercase tracking-[0.14em] text-secondary">
                    {t('orContinueWith')}
                  </p>
                  <a
                    href={githubHref}
                    className="group flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-muted/35 px-4 py-3 font-semibold transition hover:border-primary/40 hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <GitHubMark />
                    <span className="grid gap-0.5 text-left">
                      <span>{t('githubLogin')}</span>
                      <span className="text-xs font-normal text-secondary">{t('githubHint')}</span>
                    </span>
                  </a>
                </div>
              )}
            </>
          ) : githubAuth ? (
            <a
              href={githubHref}
              className="group flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-muted/35 px-4 py-3 font-semibold transition hover:border-primary/40 hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <GitHubMark />
              <span>{t('githubLogin')}</span>
            </a>
          ) : (
            <p className="text-sm text-secondary">{t('readonly')}</p>
          )}
        </div>
      </dialog>
    </>
  )
}
