import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@nuxt/icon",
    "shadcn-nuxt",
    "@nuxt/image",
    "@nuxtjs/seo",
    "@vueuse/motion/nuxt",
    "nuxt-gtag",
    "@nuxthub/core",
    "nuxt-auth-utils",
  ],
  css: ["~/assets/css/main.css", "~/assets/css/tailwind.css"],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: [
        'class-variance-authority',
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
        accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
        bucket: process.env.S3_BUCKET ?? ''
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
