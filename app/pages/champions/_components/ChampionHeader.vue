<template>
  <UCard :ui="{ body: 'p-3 sm:p-3' }">
    <div class="flex flex-wrap items-center gap-4">
      <UAvatar :src="champion.avatar" :alt="champion.name" size="2xl" :ui="{ root: 'rounded-lg' }" />

      <div class="min-w-0">
        <h1 class="text-2xl font-bold">
          {{ champion.name }} <span class="italic font-normal text-muted">{{ champion.title }}</span>
        </h1>
        <div class="flex flex-wrap gap-1 mt-1">
          <UBadge v-for="lane in champion.lanes" :key="lane" :color="laneColors[lane]" variant="solid">{{ lane }}</UBadge>
          <UBadge v-if="champion.free" color="success" variant="soft">Rotation gratuite</UBadge>
        </div>
      </div>

      <!-- Difficulté, attaque, défense, magie : de 0 à 10. -->
      <dl class="ml-auto grid grid-cols-[auto_8rem] items-center gap-x-2 gap-y-1 text-xs">
        <template v-for="stat in stats" :key="stat.label">
          <dt class="text-muted">{{ stat.label }}</dt>
          <dd><UProgress :model-value="champion.info[stat.field]" :max="10" :color="stat.color" size="sm" /></dd>
        </template>
      </dl>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type {ChampionInfoInterface, ChampionInterface, Lane} from "~/utils/interfaces/ChampionInterface";

defineProps<{ champion: ChampionInterface }>();

const laneColors: Record<Lane, 'neutral' | 'warning' | 'secondary' | 'error' | 'success'> = {
  top: 'neutral',
  jungle: 'warning',
  mid: 'secondary',
  bottom: 'error',
  support: 'success',
};

const stats: { label: string; field: keyof ChampionInfoInterface; color: 'neutral' | 'error' | 'info' | 'secondary' }[] = [
  {label: 'Difficulté', field: 'difficulty', color: 'neutral'},
  {label: 'Attaque', field: 'attack', color: 'error'},
  {label: 'Défense', field: 'defense', color: 'info'},
  {label: 'Magie', field: 'magic', color: 'secondary'},
];
</script>
