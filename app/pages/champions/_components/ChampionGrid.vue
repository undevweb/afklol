<template>
  <!-- Accueil du catalogue (aucun champion choisi) : tous les champions en petites cartes cliquables. -->
  <div class="p-4 max-w-[96rem] mx-auto">
    <div class="mb-4">
      <h1 class="af-heading text-2xl">{{ $t('champions.title') }}</h1>
      <div class="af-ornament -ml-1" />
    </div>

    <ul class="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
      <li v-for="champion in champions" :key="champion.key">
        <NuxtLink
            :to="`/champions/${champion.key}`"
            class="af-rise group relative flex flex-col items-center gap-1 rounded-sm border border-primary/20 bg-default/60 p-2 text-xs backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[0_0_14px_var(--af-glow)]"
        >
          <UAvatar :src="champion.avatar" :alt="champion.name" size="xl" class="transition group-hover:af-ring" />
          <span class="max-w-full truncate font-medium">{{ champion.name }}</span>
          <ChampionFreeBadge v-if="champion.free" class="absolute right-1 top-1" />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import {useChampionStore} from "~/stores/ChampionStore";
import ChampionFreeBadge from "./ChampionFreeBadge.vue";

const championStore = useChampionStore();
const champions = computed(() => championStore.search(''));

await championStore.fetchCatalog();
</script>
