import type { ContentStats } from '~~/shared/types/console'

export interface TerminalContext {
  /** Shown by `whoami`. */
  owner: string
  stats: () => Promise<ContentStats>
}

export interface TerminalResult {
  clear?: boolean
  output?: string
}

/** The dashboard terminal's tiny command interpreter (pure, so it is easy to test). */
export async function runTerminalCommand(raw: string, context: TerminalContext): Promise<TerminalResult> {
  const command = raw.trim()

  if (command === 'clear') return { clear: true }
  if (command === 'help') return { output: 'help · clear · whoami · date · stats · echo <text>' }
  if (command === 'whoami') return { output: `${context.owner} · developer` }
  if (command === 'date') return { output: new Date().toLocaleString() }
  if (command.startsWith('echo ')) return { output: command.slice(5) }

  if (command === 'stats') {
    try {
      const stats = await context.stats()
      return {
        output: `${stats.projects.total} projects · ${stats.posts.total} articles · ${stats.technologies.total} technologies`,
      }
    } catch {
      return { output: 'Could not load stats.' }
    }
  }

  return { output: 'Command not found. Try help.' }
}
