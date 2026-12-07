<template>
  <UCard v-if="result">
    <div class="space-y-4">
      <div class="text-center">
        <p class="text-xs uppercase tracking-wider text-muted">{{ t('theory.duel.verdict') }}</p>
        <p class="font-display text-2xl" :class="verdictClass">{{ verdict }}</p>
        <p v-if="detail" class="text-sm text-muted">{{ detail }}</p>
      </div>

      <div class="grid gap-3 md:grid-cols-2">
        <div v-for="side in sides" :key="side.id" class="rounded-sm border border-default p-3 space-y-1 text-sm">
          <p class="font-display text-sm uppercase tracking-wider" :class="side.id === 'a' ? 'text-primary' : 'text-secondary'">
            {{ side.name || t(side.id === 'a' ? 'theory.duel.blue' : 'theory.duel.red') }}
          </p>
          <dl class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 tabular-nums">
            <dt class="text-muted">{{ t('theory.duel.hit') }}</dt>
            <dd class="text-right">{{ fmt(side.summary.hit.normal, 1) }}</dd>
            <dt class="text-muted">{{ t('theory.duel.critHit') }}</dt>
            <dd class="text-right">{{ fmt(side.summary.hit.crit, 1) }}</dd>
            <dt class="text-muted">{{ t('theory.duel.averageHit') }}</dt>
            <dd class="text-right">{{ fmt(side.summary.hit.average, 1) }}</dd>
            <dt class="text-muted">{{ t('theory.duel.dps') }}</dt>
            <dd class="text-right text-highlighted">{{ fmt(side.summary.dps, 1) }}</dd>
            <dt class="text-muted">{{ t('theory.duel.hitsToKill') }}</dt>
            <dd class="text-right">{{ Number.isFinite(side.summary.hitsToKill) ? side.summary.hitsToKill : '∞' }}</dd>
            <dt class="text-muted">{{ t('theory.duel.timeToKill') }}</dt>
            <dd class="text-right">{{ Number.isFinite(side.summary.timeToKill) ? `${fmt(side.summary.timeToKill, 1)} s` : '∞' }}</dd>
          </dl>
        </div>
      </div>

      <div>
        <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h2 class="font-display text-sm uppercase tracking-wider text-highlighted">{{ t('theory.duel.healthChart') }}</h2>
          <ul class="flex gap-4 text-xs text-muted">
            <li class="flex items-center gap-1.5"><span class="inline-block h-0.5 w-5 bg-primary"/>{{ nameA || t('theory.duel.blue') }}</li>
            <li class="flex items-center gap-1.5"><span class="inline-block h-0.5 w-5 bg-secondary"/>{{ nameB || t('theory.duel.red') }}</li>
          </ul>
        </div>
        <svg :viewBox="`0 0 ${W} ${H}`" class="w-full h-auto" role="img" :aria-label="t('theory.duel.healthChart')">
          <g v-for="tick in yTicks" :key="`y${tick.value}`">
            <line :x1="PAD_L" :x2="W - PAD_R" :y1="tick.y" :y2="tick.y" stroke="var(--af-line-soft)" stroke-width="1"/>
            <text :x="PAD_L - 6" :y="tick.y + 4" text-anchor="end" fill="var(--ui-text-muted)" font-size="11">{{ tick.label }}</text>
          </g>
          <g v-for="tick in xTicks" :key="`x${tick.value}`">
            <text :x="tick.x" :y="H - 6" text-anchor="middle" fill="var(--ui-text-muted)" font-size="11">{{ tick.label }}</text>
          </g>
          <polyline :points="lineA" fill="none" stroke="var(--ui-color-primary-400)" stroke-width="2.5" stroke-linejoin="round"/>
          <polyline :points="lineB" fill="none" stroke="var(--ui-color-secondary-400)" stroke-width="2.5" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type {DuelResult, FighterStats} from '~/utils/functions/duel';

const props = defineProps<{
  result: DuelResult | null;
  statsA: FighterStats;
  statsB: FighterStats;
  nameA: string;
  nameB: string;
}>();

const {t, locale} = useI18n();
const fmt = (value: number, digits = 0) => value.toLocaleString(locale.value, {maximumFractionDigits: digits, minimumFractionDigits: digits});

const sides = computed(() => props.result ? [
  {id: 'a' as const, name: props.nameA, summary: props.result.a},
  {id: 'b' as const, name: props.nameB, summary: props.result.b},
] : []);

const winnerName = computed(() => props.result?.winner === 'a'
    ? props.nameA || t('theory.duel.blue')
    : props.nameB || t('theory.duel.red'));

const verdict = computed(() => {
  switch (props.result?.winner) {
    case 'a':
    case 'b':
      return t('theory.duel.wins', {name: winnerName.value});
    case 'draw':
      return t('theory.duel.draw');
    default:
      return t('theory.duel.noWinner');
  }
});

const verdictClass = computed(() => props.result?.winner === 'a' ? 'text-primary' : props.result?.winner === 'b' ? 'text-secondary' : 'text-muted');

const detail = computed(() => {
  const r = props.result;
  if (!r || (r.winner !== 'a' && r.winner !== 'b')) return '';
  const left = r.winner === 'a' ? r.healthA : r.healthB;
  const max = r.winner === 'a' ? props.statsA.health : props.statsB.health;
  return t('theory.duel.detail', {time: fmt(r.duration, 1), health: fmt(left), percent: fmt((left / max) * 100)});
});

const W = 720;
const H = 240;
const PAD_L = 52;
const PAD_R = 14;
const PAD_T = 12;
const PAD_B = 26;

const maxHealth = computed(() => Math.max(props.statsA.health, props.statsB.health, 1));
const maxTime = computed(() => Math.max(props.result?.duration ?? 0, 1));
const x = (time: number) => PAD_L + (time / maxTime.value) * (W - PAD_L - PAD_R);
const y = (health: number) => PAD_T + (1 - health / maxHealth.value) * (H - PAD_T - PAD_B);

/** Courbe en escalier : la vie ne change qu'aux coups (et monte en pente entre deux coups avec la régénération). */
const line = (pick: (p: {a: number; b: number}) => number) =>
    (props.result?.timeline ?? []).map((p) => `${x(p.time).toFixed(1)},${y(pick(p)).toFixed(1)}`).join(' ');
const lineA = computed(() => line((p) => p.a));
const lineB = computed(() => line((p) => p.b));

const yTicks = computed(() => Array.from({length: 5}, (_, i) => {
  const value = (maxHealth.value / 4) * i;
  return {value, y: y(value), label: fmt(Math.round(value))};
}));

const xTicks = computed(() => {
  const count = 5;
  return Array.from({length: count + 1}, (_, i) => {
    const value = (maxTime.value / count) * i;
    return {value, x: x(value), label: `${fmt(value, 1)} s`};
  });
});
</script>
