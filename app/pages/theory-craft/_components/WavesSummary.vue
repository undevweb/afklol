<template>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
    <UCard :ui="{body: 'p-3 sm:p-4'}">
      <p class="text-xs uppercase tracking-wider text-muted">{{ t('theory.summary.earned') }}</p>
      <p class="font-display text-2xl text-primary">{{ fmt(summary.earned) }} <span class="text-sm">{{ t('theory.gold') }}</span></p>
    </UCard>
    <UCard :ui="{body: 'p-3 sm:p-4'}">
      <p class="text-xs uppercase tracking-wider text-muted">{{ t('theory.summary.perfect') }}</p>
      <p class="font-display text-2xl text-secondary">{{ fmt(summary.perfect) }} <span class="text-sm">{{ t('theory.gold') }}</span></p>
    </UCard>
    <UCard :ui="{body: 'p-3 sm:p-4'}">
      <p class="text-xs uppercase tracking-wider text-muted">{{ t('theory.summary.lost') }}</p>
      <p class="font-display text-2xl" :class="summary.lost > 0 ? 'text-error' : 'text-success'">
        {{ summary.lost > 0 ? '−' : '' }}{{ fmt(summary.lost) }} <span class="text-sm">{{ t('theory.gold') }}</span>
      </p>
      <p class="text-xs text-muted">{{ t('theory.summary.efficiency', {percent: Math.round(summary.efficiency * 100)}) }}</p>
    </UCard>
    <UCard :ui="{body: 'p-3 sm:p-4'}">
      <p class="text-xs uppercase tracking-wider text-muted">{{ t('theory.summary.cs') }}</p>
      <p class="font-display text-2xl text-highlighted">{{ summary.hit }}<span class="text-muted"> / {{ summary.count }}</span></p>
      <p class="text-xs text-muted">{{ t('theory.summary.csPerMin', {value: csPerMinute}) }}</p>
    </UCard>

    <div v-if="summary.lost > 0" class="col-span-full flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      <span>{{ t('theory.summary.lostBy') }}</span>
      <span v-for="kind in lostKinds" :key="kind">
        {{ t(`theory.kinds.${kind}`) }} : <strong class="text-error">−{{ fmt(lostByKind[kind]) }}</strong>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {FarmSummary, MinionKind} from '~/utils/functions/minionWaves';

const props = defineProps<{
  summary: FarmSummary;
  lostByKind: Record<MinionKind, number>;
  minutes: number;
}>();

const {t, locale} = useI18n();

const fmt = (value: number) => value.toLocaleString(locale.value);
const csPerMinute = computed(() => (props.minutes > 0 ? (props.summary.hit / props.minutes).toFixed(1) : '0'));
const lostKinds = computed(() => (['melee', 'caster', 'siege', 'super'] as const).filter((kind) => props.lostByKind[kind] > 0));
</script>
