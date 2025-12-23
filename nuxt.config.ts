// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: ["@pinia/nuxt"],
  runtimeConfig: {
    public: {
      apiBaseUrl:
        process.env.NUXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api",
    },
  },

  app: {
    head: {
      title: "Domain Ranking App",
      titleTemplate: "%s - Domain Ranking App",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Check where any website ranks among the top 1 million domains",
        },
      ],
    },
  },

  css: ["~/assets/css/main.css"],
  typescript: {
    strict: true,
  },
})
