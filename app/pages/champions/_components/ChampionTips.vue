<template>
  <UCard :ui="{ root: 'h-full', body: 'h-full p-3 sm:p-3 flex flex-col' }">
    <UTabs v-model="side" :items="sides" :content="false" size="sm" />
    <ul class="list-disc marker:text-primary pl-5 mt-2 text-sm space-y-1 overflow-y-auto">
      <li v-for="tip in tips" :key="tip">{{ tip }}</li>
    </ul>
  </UCard>
</template>

<script setup lang="ts">
import type {ChampionInterface} from "~/utils/interfaces/ChampionInterface";

const props = defineProps<{ champion: ChampionInterface }>();

const {t} = useI18n();
const sides = computed(() => [
  {label: t('champions.tips.ally'), value: 'ally'},
  {label: t('champions.tips.enemy'), value: 'enemy'},
]);
const side = ref('ally');
const tips = computed(() => side.value === 'ally' ? props.champion.allyTips : props.champion.enemyTips);
</script>
