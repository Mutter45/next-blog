import type { ReactNode } from 'react'

const padding = {
  default: 'py-[clamp(2rem,5vw,4.5rem)]',
  compact: 'py-12',
  home: 'pt-[clamp(2rem,5vw,5rem)] pb-16',
}

export default function PageMain({
  children,
  spacing = 'default',
}: {
  children: ReactNode
  spacing?: keyof typeof padding
}) {
  return (
    <main
      className={`mx-auto w-[calc(100%-2rem)] max-w-[1240px] min-[641px]:w-[calc(100%-3rem)] ${padding[spacing]}`}
    >
      {children}
    </main>
  )
}
