<template>
  <UCard :ui="{ root: 'h-full', body: 'h-full p-4 sm:p-4 overflow-y-auto' }">
    <p class="af-heading text-xs mb-2">{{ $t('champions.lore') }}</p>
    <p class="italic text-sm leading-relaxed">{{ champion.lore }}</p>
  </UCard>
</template>

<script setup lang="ts">
import type {ChampionInterface} from "~/utils/interfaces/ChampionInterface";

defineProps<{ champion: ChampionInterface }>();
</script>
