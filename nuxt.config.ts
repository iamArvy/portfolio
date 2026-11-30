import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@nuxt/icon",
    "@nuxt/content",
    "shadcn-nuxt",
    "@nuxt/image",
    "@nuxtjs/seo",
    "@vueuse/motion/nuxt",
    "nuxt-gtag",
    "nuxt-studio",
    "@nuxthub/core",
    "nuxt-auth-utils",
  ],
  css: ["~/assets/css/main.css", "~/assets/css/tailwind.css"],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        'class-variance-authority',
        'date-fns',
        'vue-draggable-plus',
        'vue-codemirror',
        '@codemirror/lang-markdown',
        '@codemirror/theme-one-dark',
      ]
    }
  },
  shadcn: {
    prefix: "",
    componentDir: "./app/components/ui",
  },
  content: {
    build: {
      markdown: {
        toc: {
          depth: 3,
        },
        highlight: {
          theme: {
            default: "github-light",
            dark: "github-dark",
            sepia: "monokai",
          },
          langs: ["js", "ts", "html", "bash", "json"],
        },
      },
    },
  },
  studio: {
    route: "/admin",
    repository: {
      provider: "github", // 'github' or 'gitlab'
      owner: "iamArvy",
      repo: "portfolio",
      branch: "main",
    },
  },
  site: {
    url: process.env.NUXT_SITE_URL,
    name: "Oluwaseyi Oke — Web Developer & Backend Engineer",
    description:
      "Portfolio of Oluwaseyi Oke — building polished, fast, and resilient web platforms with a focus on backend engineering.",
    author: "Oluwaseyi Oke",
    defaultLocale: "en",
    ogTitle: "Oluwaseyi Oke — Web Developer & Backend Engineer",
    ogDescription: "Building polished, fast, and resilient web platforms.",
    ogImage: process.env.NUXT_SITE_URL + "/og-image.jpg",
    twitterCard: "summary_large_image",
    twitterImage: process.env.NUXT_SITE_URL + "/og-image.jpg",
    themeColor: "#0a1024",
    keywords:
      "Web Development, Software Engineer, Backend Engineer, Cloud Solutions Architect, Fullstack Developer, Portfolio",
  },
  gtag: {
    enabled: process.env.NODE_ENV === "production",
    id: "G-PHDEFWH3MM",
  },
  hub: {
    db: {
      dialect: 'sqlite',
      driver: 'd1-http'
    },
    // Dev: local filesystem (.data/blob). Production: see $production below.
    blob: true,
  },
  $production: {
    hub: {
      blob: {
        // Explicit S3 driver pointed at Cloudflare R2 (S3_* env vars).
        // Without this, NuxtHub auto-selects Vercel Blob on Vercel.
        driver: 's3',
      },
    },
  },
  routeRules: {
    '/console/**': { robots: false },
  },
  sitemap: {
    exclude: ['/console/**'],
  },
  runtimeConfig: {
    adminPassword: '',
    session: {
      maxAge: 60 * 60 * 12
    },
    loginRateLimit: {
      maxAttempts: 5,
      windowMinutes: 15,
    },
  }
});
