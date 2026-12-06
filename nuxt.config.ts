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
  colorMode: {preference: 'dark', fallback: 'dark', storageKey: 'afklol-color-mode'},
  app: {
    pageTransition: {name: 'page', mode: 'out-in'},
    head: {
      link: [
        {rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg'},
        {rel: 'icon', type: 'image/x-icon', href: '/favicon.ico', sizes: '48x48'},
        {rel: 'apple-touch-icon', href: '/apple-touch-icon.png'},
      ],
    },
  },
  i18n: {
    locales: [
      {code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr_FR.json'},
      {code: 'en', language: 'en-GB', name: 'English', file: 'en_EN.json'},
      {code: 'es', language: 'es-ES', name: 'Español', file: 'es_ES.json'},
      {code: 'it', language: 'it-IT', name: 'Italiano', file: 'it_IT.json'},
      {code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de_DE.json'},
    ],
    defaultLocale: 'fr',
    // Pas de préfixe d'adresse (/en/...) pour l'instant : changer de langue ne change pas de page. Les routes par langue
    // viendront avec l'extraction des textes (voir le blanc constaté au changement de route localisée avec la transition de page).
    strategy: 'no_prefix',
    // Les textes pas encore traduits s'affichent en français.
    // La langue choisie est retenue (cookie) et sert aussi à demander le contenu de jeu à l'API (`?lang=`).
    detectBrowserLanguage: {useCookie: true, cookieKey: 'afklol_lang', redirectOn: 'root', fallbackLocale: 'fr'}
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
