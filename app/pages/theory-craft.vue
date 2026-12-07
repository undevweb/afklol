<template>
  <div class="max-w-6xl mx-auto p-4 space-y-4">
    <div>
      <h1 class="af-heading text-2xl md:text-3xl">{{ t('theory.title') }}</h1>
      <div class="af-ornament -ml-1"/>
      <p class="mt-1 text-sm text-muted">{{ t('theory.subtitle') }}</p>
    </div>

    <UTabs
        :model-value="route.path"
        :items="tabs"
        :content="false"
        class="w-full"
        @update:model-value="goTo"
    />

    <NuxtPage/>
  </div>
</template>

<script setup lang="ts">
import type {TabsItem} from '@nuxt/ui';

const {t} = useI18n();
const route = useRoute();

const tabs = computed<TabsItem[]>(() => [
  {label: t('theory.tabs.waves'), icon: 'i-lucide-layers', value: '/theory-craft/waves'},
  {label: t('theory.tabs.duel'), icon: 'i-lucide-swords', value: '/theory-craft/duel'},
  {label: t('theory.tabs.more'), icon: 'i-lucide-flask-conical', value: '/theory-craft/more'},
]);

function goTo(value: string | number) {
  navigateTo(String(value));
}

useSeoMeta({title: () => `${t('theory.title')} — AFKLOL`});
</script>
