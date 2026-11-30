
const GREETINGS = [
  'Good morning',
  'Good afternoon',
  'Good evening',
] as const

export function greeting(date: Date) {
  const hour = date.getHours()

  return hour < 12
    ? GREETINGS[0]
    : hour < 18
      ? GREETINGS[1]
      : GREETINGS[2]
}