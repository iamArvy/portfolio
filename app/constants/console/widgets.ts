import type { WidgetKind, WidgetSize } from '~~/shared/types/console'

export const WIDGET_META: Record<WidgetKind, { title: string; description: string; icon: string; sizes: WidgetSize[] }> = {
  welcome: { title: 'Welcome', description: 'Greeting, date and a rotating developer note.', icon: 'lucide:sparkles', sizes: ['lg', 'xl'] },
  stats: { title: 'Statistics', description: 'Projects, posts, toolkit and traffic counts.', icon: 'lucide:gauge', sizes: ['lg', 'xl'] },
  health: { title: 'Website status', description: 'Live availability check (not connected yet).', icon: 'lucide:heart-pulse', sizes: ['sm', 'md', 'lg'] },
  'quick-actions': { title: 'Quick actions', description: 'Shortcuts for common tasks.', icon: 'lucide:zap', sizes: ['sm', 'md', 'lg'] },
  activity: { title: 'Recent activity', description: 'Timeline of your latest console actions.', icon: 'lucide:activity', sizes: ['md', 'lg', 'xl'] },
  deployment: { title: 'Latest deployment', description: 'Most recent deployment (not connected yet).', icon: 'lucide:rocket', sizes: ['sm', 'md', 'lg'] },
  'dev-stats': { title: 'Developer statistics', description: 'Projects by type, toolkit usage, recent updates.', icon: 'lucide:chart-column', sizes: ['md', 'lg', 'xl'] },
  heatmap: { title: 'Activity heatmap', description: 'Your console activity across the year.', icon: 'lucide:grid-3x3', sizes: ['lg', 'xl'] },
  github: { title: 'GitHub activity', description: 'Recent public pushes and events.', icon: 'lucide:github', sizes: ['sm', 'md', 'lg'] },
  'world-clock': { title: 'World clock', description: 'Local time plus your chosen time zones.', icon: 'lucide:clock-3', sizes: ['sm', 'md', 'lg'] },
  'focus-timer': { title: 'Focus timer', description: 'Pomodoro sessions with breaks.', icon: 'lucide:timer', sizes: ['sm', 'md', 'lg'] },
  terminal: { title: 'Terminal', description: 'A playful console with safe built-in commands.', icon: 'lucide:square-terminal', sizes: ['md', 'lg', 'xl'] },
  notes: { title: 'Scratchpad', description: 'Quick personal notes, saved automatically.', icon: 'lucide:sticky-note', sizes: ['sm', 'md', 'lg'] },
  upcoming: { title: 'Upcoming content', description: 'Scheduled posts and drafts in progress.', icon: 'lucide:calendar-clock', sizes: ['md', 'lg', 'xl'] },
}

export const SIZE_CLASS: Record<WidgetSize, string> = {
  sm: 'md:col-span-3 xl:col-span-3',
  md: 'md:col-span-3 xl:col-span-4',
  lg: 'md:col-span-6 xl:col-span-8',
  xl: 'md:col-span-6 xl:col-span-12',
}

export const SIZE_LABEL: Record<WidgetSize, string> = { sm: 'Small', md: 'Medium', lg: 'Large', xl: 'Full width' }
