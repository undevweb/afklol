<template>
  <UCard :ui="{ body: 'p-3 sm:p-3' }">
    <div class="flex flex-wrap items-center gap-4">
      <UAvatar :src="champion.avatar" :alt="champion.name" size="2xl" class="af-ring" :ui="{ root: 'rounded-sm' }" />

      <div class="min-w-0">
        <h1 class="text-2xl font-bold uppercase tracking-wider text-highlighted">
          {{ champion.name }} <span class="font-sans text-base normal-case italic font-normal tracking-normal text-primary">{{ champion.title }}</span>
        </h1>
        <div class="flex flex-wrap gap-1 mt-1">
          <span v-for="lane in champion.lanes" :key="lane" class="inline-flex items-center gap-1 rounded-sm border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <img :src="`/images/positions/${lane === 'bottom' ? 'bot' : lane}.png`" alt="" class="size-4">{{ $t(`compositions.roles.${lane}`) }}
          </span>
          <UBadge v-if="champion.free" color="success" variant="soft">{{ $t('champions.free') }}</UBadge>
        </div>
      </div>

      <!-- Difficulté, attaque, défense, magie : de 0 à 10. -->
      <dl class="ml-auto grid grid-cols-[auto_8rem] items-center gap-x-2 gap-y-1 text-xs">
        <template v-for="stat in stats" :key="stat.label">
          <dt class="text-muted">{{ $t(stat.label) }}</dt>
          <dd><UProgress :model-value="champion.info[stat.field]" :max="10" :color="stat.color" size="sm" /></dd>
        </template>
      </dl>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type {ChampionInfoInterface, ChampionInterface} from "~/utils/interfaces/ChampionInterface";

defineProps<{ champion: ChampionInterface }>();

const stats: { label: string; field: keyof ChampionInfoInterface; color: 'primary' | 'error' | 'info' | 'secondary' }[] = [
  {label: 'champions.stats.difficulty', field: 'difficulty', color: 'primary'},
  {label: 'champions.stats.attack', field: 'attack', color: 'error'},
  {label: 'champions.stats.defense', field: 'defense', color: 'info'},
  {label: 'champions.stats.magic', field: 'magic', color: 'secondary'},
];
</script>
