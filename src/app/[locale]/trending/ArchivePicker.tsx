'use client'
import { useRouter } from '@/i18n/navigation'
import { CalendarDays } from 'lucide-react'

export default function ArchivePicker({
  dates,
  date,
  label,
}: {
  dates: string[]
  date: string
  label: string
}) {
  const router = useRouter()
  return (
    <label className="archive-picker">
      <CalendarDays size={17} />
      {label}
      <select value={date} onChange={(e) => router.push('/trending?date=' + e.target.value)}>
        {dates.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </select>
    </label>
  )
}
