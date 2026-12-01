// Small native date helpers for the content calendar (weeks start on Monday).

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

export const addMonths = (date: Date, months: number) => new Date(date.getFullYear(), date.getMonth() + months, 1)

/** Every day shown in a month grid: from the Monday on/before the 1st to the Sunday on/after the last day. */
export function monthGrid(month: Date): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)

  const start = new Date(first)
  start.setDate(first.getDate() - ((first.getDay() + 6) % 7))

  const end = new Date(last)
  end.setDate(last.getDate() + ((7 - last.getDay()) % 7))

  const days: Date[] = []
  for (const day = new Date(start); day <= end; day.setDate(day.getDate() + 1)) days.push(new Date(day))
  return days
}
