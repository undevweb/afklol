<template>
  <!-- Sous `lg` : une bande qu'on fait défiler ; à partir de `lg` : une colonne collée à gauche. -->
  <nav class="lg:w-32 shrink-0 border-b lg:border-b-0 lg:border-r border-primary/20 bg-default/60 backdrop-blur lg:h-full flex flex-col">
    <div class="p-2">
      <UInput v-model="keyword" :placeholder="$t('champions.search')" icon="i-lucide-search" size="sm" class="w-full" />
    </div>

    <ul class="flex lg:flex-col overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto gap-1 px-2 pb-2 flex-1">
      <li v-for="champion in champions" :key="champion.key" class="shrink-0">
        <NuxtLink
            :to="`/champions/${champion.key}`"
            :class="[
              'flex flex-col items-center gap-1 rounded-sm p-1.5 text-xs w-20 lg:w-full transition',
              champion.key === selectedKey ? 'bg-primary/15 font-semibold text-primary opacity-100 shadow-[inset_2px_0_0_var(--ui-color-primary-400)]' : 'opacity-60 hover:opacity-100 hover:bg-elevated',
            ]"
        >
          <div class="relative">
            <UAvatar :src="champion.avatar" :alt="champion.name" size="lg" :class="champion.key === selectedKey ? 'af-ring' : ''" />
            <ChampionFreeBadge v-if="champion.free" class="absolute -right-1 -top-1" />
          </div>
          <span class="truncate max-w-full">{{ champion.name }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import {useChampionStore} from "~/stores/ChampionStore";
import ChampionFreeBadge from "./ChampionFreeBadge.vue";

defineProps<{ selectedKey: number }>();

const championStore = useChampionStore();
const keyword = ref('');
const champions = computed(() => championStore.search(keyword.value));

await championStore.fetchCatalog();
</script>
