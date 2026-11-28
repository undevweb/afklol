<template>
  <UCard>
    <h3 class="text-lg font-semibold">Avec les alliés</h3>
    <ul class="list-disc pl-5 mt-1 text-sm space-y-1">
      <li v-for="tip in champion.allyTips" :key="tip">{{ tip }}</li>
    </ul>

    <USeparator class="my-4" />

    <h3 class="text-lg font-semibold">Contre les ennemis</h3>
    <ul class="list-disc pl-5 mt-1 text-sm space-y-1">
      <li v-for="tip in champion.enemyTips" :key="tip">{{ tip }}</li>
    </ul>
  </UCard>
</template>

<script setup lang="ts">
import type {ChampionInterface} from "~/utils/interfaces/ChampionInterface";

defineProps<{ champion: ChampionInterface }>();
</script>
