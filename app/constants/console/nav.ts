import type { NavItem } from "~/types/navigation";

export const CONSOLE_NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Command",
    items: [
      {
        to: "/overview",
        label: "Overview",
        icon: "lucide:layout-dashboard",
        keywords: "dashboard home",
      },
    ],
  },
  {
    label: "Content",
    items: [
      {
        to: "/projects",
        label: "Projects",
        icon: "lucide:folder-kanban",
        keywords: "work case study",
      },
      {
        to: "/blog",
        label: "Blog",
        icon: "lucide:book-open-text",
        keywords: "articles posts writing",
      },
      {
        to: "/technologies",
        label: "Tech stack",
        icon: "lucide:layers",
        keywords: "toolkit technologies",
      },
      {
        to: "/media",
        label: "Media library",
        icon: "lucide:image",
        keywords: "images uploads files",
      },
    ],
  },
  {
    label: "Website",
    items: [
      {
        to: "/website",
        label: "Site settings",
        icon: "lucide:globe",
        keywords: "profile homepage contact seo footer availability",
      },
      {
        to: "/calendar",
        label: "Content calendar",
        icon: "lucide:calendar-days",
        keywords: "schedule planning",
      },
    ],
  },
  {
    label: "Insights",
    items: [
      {
        to: "/analytics",
        label: "Analytics",
        icon: "lucide:chart-no-axes-combined",
        keywords: "visitors traffic",
      },
      {
        to: "/activity",
        label: "Activity",
        icon: "lucide:activity",
        keywords: "history heatmap log",
      },
    ],
  },
  {
    label: "Developer",
    items: [
      {
        to: "/deployments",
        label: "Deployments",
        icon: "lucide:rocket",
        keywords: "vercel builds",
      },
      {
        to: "/github",
        label: "GitHub",
        icon: "lucide:github",
        keywords: "repos commits",
      },
    ],
  },
  {
    label: "Workspace",
    items: [
      {
        to: "/ideas",
        label: "Idea vault",
        icon: "lucide:lightbulb",
        keywords: "notes ideas",
      },
      {
        to: "/settings",
        label: "Settings",
        icon: "lucide:settings",
        keywords: "password account preferences",
      },
    ],
  },
];

export const ALL_CONSOLE_NAV = CONSOLE_NAV_GROUPS.flatMap((group) =>
  group.items.map((item) => ({
    ...item,
    group: group.label,
  })),
);
