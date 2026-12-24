import MotionProvider from '@/components/MotionProvider'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { Geist, Geist_Mono } from 'next/font/google'
import { paletteBootstrap } from '@/lib/palette'
import '../globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

interface LocaleLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const dynamicParams = false

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params

  // 验证locale是否有效
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }
  setRequestLocale(locale)

  // 获取消息
  const messages = await getMessages()

  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme')||'dark';document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t==='light'?'light':'dark'}catch(e){}",
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: paletteBootstrap }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background font-sans text-foreground antialiased transition-colors duration-300`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <MotionProvider>
            <div className="isolate flex min-h-dvh flex-col">
              <div
                className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_8%,hsl(var(--primary)/.055),transparent_42%)]"
                aria-hidden="true"
              />
              {children}
            </div>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
