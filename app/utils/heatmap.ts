export interface HeatmapDay {
  key: string
  date: Date
  count: number
}

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/** One cell per day, oldest first, ending on `today` (local time). Default is ~six months. */
export function buildHeatmap(events: { createdAt: string }[], today: Date, days = 182): HeatmapDay[] {
  const counts = new Map<string, number>()
  for (const event of events) {
    const key = dayKey(new Date(event.createdAt))
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today)
    date.setDate(date.getDate() - (days - 1) + index)
    const key = dayKey(date)
    return { key, date, count: counts.get(key) ?? 0 }
  })
}

export const heatClass = (count: number) =>
  count === 0 ? 'bg-heat-0'
    : count < 3 ? 'bg-heat-1'
      : count < 6 ? 'bg-heat-2'
        : count < 10 ? 'bg-heat-3'
          : 'bg-heat-4'
