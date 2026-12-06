// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  // hooks: {
  //   'prerender:routes' ({ routes }) {
  //     routes.clear() // Do not generate any routes (except the defaults)
  //   },
  // },
  // router : {
  //   options : {
  //     hashMode:true // add # for routes => better for spa because routing is only on client side
  //     // but it's not good for seo, so stay with true only for spa
  //   }
  // },
  modules: [
    '@nuxt/eslint',
    '@nuxt/hints',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
  ],
  css: ['~/assets/css/main.css'],
  // Thème sombre par défaut (identité hextech) ; le clair reste disponible.
  colorMode: {preference: 'dark', fallback: 'dark'},
  app: {pageTransition: {name: 'page', mode: 'out-in'}},
  i18n: {
    locales: [
      {
        code: 'en',
        file: 'en_EN.json'
      },
      {
        code: 'fr',
        file: 'fr_FR.json'
      }
    ],
    defaultLocale: 'fr'
  },
  runtimeConfig: {
    public: {
      apiUrl: '',
      environment: '',
      legalName: '',
      legalStatus: '',
      legalAddress: '',
      legalRegistration: '',
      legalContactEmail: '',
    },
  },
})
