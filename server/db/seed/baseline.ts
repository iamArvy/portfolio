/*
 * Baseline data for the console. Values are taken from the existing
 * app/constants (profile, stack, contact, navs) and the contact page copy.
 * Everything here is inserted only if missing (onConflictDoNothing), so
 * console edits are never overwritten.
 */

export const SEED_CATEGORIES = ['Frontend', 'Backend', 'DevOps & Cloud'] as const

export const SEED_TOOLS: { category: (typeof SEED_CATEGORIES)[number]; name: string; tagline: string }[] = [
  { category: 'Frontend', name: 'Nuxt.js', tagline: 'Vue meta-framework' },
  { category: 'Frontend', name: 'Vue.js', tagline: 'Progressive UI framework' },
  { category: 'Frontend', name: 'Inertia.js', tagline: 'SPA-like monolith bridge' },
  { category: 'Frontend', name: 'JavaScript', tagline: 'Core language' },
  { category: 'Frontend', name: 'TypeScript', tagline: 'Typed JavaScript' },
  { category: 'Frontend', name: 'Tailwind CSS', tagline: 'Utility-first styling' },
  { category: 'Frontend', name: 'Shadcn UI', tagline: 'Component system' },
  { category: 'Backend', name: 'NestJS', tagline: 'Scalable Node framework' },
  { category: 'Backend', name: 'Laravel', tagline: 'PHP backend framework' },
  { category: 'Backend', name: 'PHP', tagline: 'Server-side language' },
  { category: 'Backend', name: 'PostgreSQL', tagline: 'Relational database' },
  { category: 'Backend', name: 'MySQL', tagline: 'Relational database' },
  { category: 'Backend', name: 'MongoDB', tagline: 'NoSQL document DB' },
  { category: 'Backend', name: 'Redis', tagline: 'Cache & in-memory store' },
  { category: 'DevOps & Cloud', name: 'AWS', tagline: 'Cloud platform' },
  { category: 'DevOps & Cloud', name: 'CloudFormation', tagline: 'Infrastructure as code' },
  { category: 'DevOps & Cloud', name: 'Terraform', tagline: 'Infrastructure as code' },
  { category: 'DevOps & Cloud', name: 'Docker', tagline: 'Containerization' },
  { category: 'DevOps & Cloud', name: 'GitHub Actions', tagline: 'CI/CD pipelines' },
]

export function buildDefaultSettings(): Record<string, Record<string, unknown>> {
  const year = new Date().getFullYear()
  const email = 'okeoluwaseyimarvellous@gmail.com'

  return {
    profile: {
      fullName: 'Oluwaseyi Oke',
      title: 'Web Developer and Backend Engineer',
      intro: '',
      bio: "I'm a Full-Stack Web Developer, Cloud Solutions Architect specializing in AWS cloud-native solutions. I design and build scalable, secure, and high-performance applications, leveraging automation and modern development practices to streamline workflows and optimize efficiency. With a strong DevOps mindset, I focus on reliability, cost optimization, and seamless deployments to deliver robust digital solutions.",
      summary: '',
      photoUrl: '/images/myimg.jpeg',
      resumeUrl: null,
    },
    homepage: {
      heroHeading: 'Building polished, fast, and resilient web platforms.',
      heroDescription:
        'Portfolio of Oluwaseyi Oke — building polished, fast, and resilient web platforms with a focus on backend engineering.',
      featuredProjectIds: [],
      sections: [
        { id: 'hero', label: 'Hero', visible: true },
        { id: 'stack', label: 'Tech stack', visible: true },
        { id: 'projects', label: 'Projects', visible: true },
        { id: 'blog', label: 'Blog', visible: true },
        { id: 'contact', label: 'Contact', visible: true },
      ],
      primaryCta: { label: 'View projects', href: '/projects' },
      secondaryCta: { label: 'Get in touch', href: '/contact' },
    },
    contact: {
      email,
      heading: "Let's build something worth shipping",
      description:
        "The fastest path to me is email — but I'm equally reachable via the channels below. I read everything.",
      links: [
        { id: crypto.randomUUID(), label: 'Email', url: `mailto:${email}`, value: email, description: 'Best for project inquiries and serious questions.', icon: 'lucide:mail' },
        { id: crypto.randomUUID(), label: 'Github', url: 'https://github.com/iamArvy', value: 'iamArvy', description: 'Open-source projects and side experiments.', icon: 'lucide:github' },
        { id: crypto.randomUUID(), label: 'LinkedIn', url: 'https://linkedin.com/in/oluwaseyioke-webdev', value: 'Oluwaseyi Oke', description: 'For roles, partnerships, and longer-form intros.', icon: 'lucide:linkedin' },
        { id: crypto.randomUUID(), label: 'Whatsapp', url: 'https://wa.me/message/SRV5Q4ZIO7BBH1', value: '+2349160397775', description: 'Quick responses, typically responds within 5 minutess', icon: 'logos:whatsapp-icon' },
      ],
    },
    availability: {
      status: 'available',
      headline: 'Open to select engineering work',
      message:
        'I take on a small number of engagements each quarter — usually involving backend systems, API design, or full-stack product work where craft matters.',
      workTypes: ['Backend systems', 'API design', 'Full-stack product work'],
      ctaLabel: 'Start a conversation',
      ctaHref: `mailto:${email}`,
    },
    seo: {
      defaultTitle: 'Oluwaseyi Oke — Web Developer & Backend Engineer',
      titleTemplate: '%s - Oluwaseyi Oke',
      metaDescription:
        'Portfolio of Oluwaseyi Oke — building polished, fast, and resilient web platforms with a focus on backend engineering.',
      ogImageUrl: null,
      twitterHandle: '',
      canonicalUrl: process.env.NUXT_SITE_URL ?? '',
      allowIndexing: true,
    },
    footer: {
      description: '',
      copyright: `© ${year} Oluwaseyi Oke`,
      navigation: [
        { label: 'Home', href: '/' },
        { label: 'Projects', href: '/projects' },
        { label: 'Blog', href: '/blog' },
        { label: 'Contact', href: '/contact' },
      ],
      showSocialLinks: true,
    },
  }
}

// Same defaults as the console contract, except the two widgets that depend
// on the deferred health-check / deployments integrations start hidden.
export const DEFAULT_DASHBOARD: Record<string, unknown> = {
  widgets: [
    { id: 'welcome', visible: true, size: 'xl' },
    { id: 'stats', visible: true, size: 'xl' },
    { id: 'health', visible: false, size: 'md' },
    { id: 'quick-actions', visible: true, size: 'md' },
    { id: 'world-clock', visible: true, size: 'md' },
    { id: 'activity', visible: true, size: 'lg' },
    { id: 'deployment', visible: false, size: 'md' },
    { id: 'dev-stats', visible: true, size: 'lg' },
    { id: 'github', visible: true, size: 'md' },
    { id: 'heatmap', visible: true, size: 'xl' },
    { id: 'terminal', visible: true, size: 'lg' },
    { id: 'focus-timer', visible: true, size: 'md' },
    { id: 'upcoming', visible: true, size: 'lg' },
    { id: 'notes', visible: false, size: 'md' },
  ],
  timezones: ['Africa/Lagos', 'Europe/London', 'UTC'],
  timer: { focus: 25, shortBreak: 5, longBreak: 15 },
  notes: '',
  sidebarCollapsed: false,
}
