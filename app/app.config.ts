// Thème Nuxt UI : la palette est dans `assets/css/main.css`, ici la forme des composants.
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'gold',
      secondary: 'hex',
      neutral: 'navy',
    },
    card: {
      slots: {
        root: 'rounded-sm overflow-visible',
      },
      variants: {
        variant: {
          outline: {root: 'hex-panel ring-0 divide-default'},
          subtle: {root: 'hex-panel ring-0 divide-default'},
        },
      },
    },
    tabs: {
      slots: {
        trigger: 'font-display uppercase tracking-wider rounded-none',
      },
      defaultVariants: {
        variant: 'link',
      },
    },
    button: {
      slots: {
        base: 'rounded-sm font-medium tracking-wide',
      },
    },
    badge: {
      slots: {
        base: 'rounded-sm uppercase tracking-wider font-semibold',
      },
    },
    input: {
      slots: {
        root: 'rounded-sm',
        base: 'rounded-sm',
      },
    },
    select: {
      slots: {
        base: 'rounded-sm',
      },
    },
    alert: {
      slots: {
        root: 'rounded-sm',
      },
    },
    progress: {
      slots: {
        base: 'rounded-none',
        indicator: 'rounded-none',
      },
    },
    header: {
      slots: {
        root: 'bg-default/70 backdrop-blur-md border-b-0 after:content-[\'\'] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-primary/60 after:to-transparent',
      },
    },
    navigationMenu: {
      slots: {
        link: 'font-display uppercase tracking-wider text-[0.8rem]',
      },
    },
  },
})
