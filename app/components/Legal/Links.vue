<template>
  <nav :aria-label="$t('legal.title')" class="flex flex-wrap gap-x-4 gap-y-1 text-xs opacity-80">
    <NuxtLink v-for="link in links" :key="link.id" :to="link.to" class="underline-offset-2 hover:underline">
      {{ $t(link.label) }}
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
/** Les liens vers les trois textes juridiques ; `current` retire celui de la page où l'on se trouve. */
const props = defineProps<{ current?: 'privacy' | 'terms' | 'notice' }>();

const all = [
  {id: 'terms', to: '/terms', label: 'legal.terms'},
  {id: 'privacy', to: '/privacy', label: 'legal.privacy'},
  {id: 'notice', to: '/legal', label: 'legal.notice'},
] as const;

const links = computed(() => all.filter((link) => link.id !== props.current));
</script>
