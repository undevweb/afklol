<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-display text-sm uppercase tracking-wider text-highlighted">{{ t('theory.chart.title') }}</h2>
      <ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <li class="flex items-center gap-1.5"><span class="inline-block h-0.5 w-5 bg-primary"/>{{ t('theory.chart.yours') }}</li>
        <li class="flex items-center gap-1.5"><span class="inline-block h-0 w-5 border-t-2 border-dashed border-secondary"/>{{ t('theory.chart.perfect') }}</li>
        <li class="flex items-center gap-1.5"><span class="inline-block size-3 bg-error/30"/>{{ t('theory.chart.lost') }}</li>
      </ul>
    </div>

    <svg
        v-if="results.length"
        :viewBox="`0 0 ${W} ${H}`"
        class="w-full h-auto"
        role="img"
        :aria-label="t('theory.chart.title')"
    >
      <g v-for="tick in yTicks" :key="`y${tick.value}`">
        <line :x1="PAD_L" :x2="W - PAD_R" :y1="tick.y" :y2="tick.y" stroke="var(--af-line-soft)" stroke-width="1"/>
        <text :x="PAD_L - 6" :y="tick.y + 4" text-anchor="end" fill="var(--ui-text-muted)" font-size="11">{{ tick.label }}</text>
      </g>
      <g v-for="tick in xTicks" :key="`x${tick.minute}`">
        <text :x="tick.x" :y="H - 6" text-anchor="middle" fill="var(--ui-text-muted)" font-size="11">{{ tick.minute }}'</text>
      </g>

      <!-- écart entre farm parfait et farm réel -->
      <path :d="gapPath" fill="var(--ui-color-error-500)" fill-opacity="0.3"/>
      <polyline :points="perfectLine" fill="none" stroke="var(--ui-color-secondary-400)" stroke-width="2" stroke-dasharray="6 4"/>
      <polyline :points="earnedLine" fill="none" stroke="var(--ui-color-primary-400)" stroke-width="2.5" stroke-linejoin="round"/>

      <!-- zones de survol, une par vague : l'infobulle native donne le détail -->
      <g v-for="(point, i) in points" :key="point.number">
        <rect :x="point.x - step / 2" :y="PAD_T" :width="step" :height="H - PAD_T - PAD_B" fill="transparent">
          <title>{{ point.tip }}</title>
        </rect>
        <circle v-if="results.length <= 45" :cx="point.x" :cy="point.earnedY" r="2.5" fill="var(--ui-color-primary-400)" pointer-events="none"/>
        <circle v-if="i === results.length - 1" :cx="point.x" :cy="point.earnedY" r="4.5" fill="var(--ui-color-primary-300)" pointer-events="none"/>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
import type {WaveResult} from '~/utils/functions/minionWaves';
import {formatClock} from '~/utils/functions/minionWaves';

const props = defineProps<{results: WaveResult[]}>();
const {t, locale} = useI18n();

const W = 720;
const H = 260;
const PAD_L = 46;
const PAD_R = 14;
const PAD_T = 12;
const PAD_B = 26;

const maxTime = computed(() => props.results[props.results.length - 1]?.wave.time ?? 0);
const maxGold = computed(() => niceMax(props.results[props.results.length - 1]?.perfectTotal ?? 0));
const step = computed(() => (W - PAD_L - PAD_R) / Math.max(props.results.length, 1));

function niceMax(value: number): number {
  const unit = value > 4000 ? 2000 : value > 1500 ? 1000 : 500;
  return Math.max(unit, Math.ceil(value / unit) * unit);
}

const x = (time: number) => PAD_L + (maxTime.value > 0 ? (time / maxTime.value) * (W - PAD_L - PAD_R) : 0);
const y = (gold: number) => PAD_T + (1 - gold / maxGold.value) * (H - PAD_T - PAD_B);

const points = computed(() => props.results.map((r) => ({
  number: r.wave.number,
  x: x(r.wave.time),
  earnedY: y(r.earnedTotal),
  tip: t('theory.chart.tip', {
    wave: r.wave.number,
    time: formatClock(r.wave.time),
    earned: r.earnedTotal.toLocaleString(locale.value),
    perfect: r.perfectTotal.toLocaleString(locale.value),
  }),
})));

const line = (pick: (r: WaveResult) => number) =>
    props.results.map((r) => `${x(r.wave.time).toFixed(1)},${y(pick(r)).toFixed(1)}`).join(' ');
const perfectLine = computed(() => line((r) => r.perfectTotal));
const earnedLine = computed(() => line((r) => r.earnedTotal));
const gapPath = computed(() => {
  if (!props.results.length) return '';
  const top = props.results.map((r) => `${x(r.wave.time).toFixed(1)},${y(r.perfectTotal).toFixed(1)}`);
  const bottom = [...props.results].reverse().map((r) => `${x(r.wave.time).toFixed(1)},${y(r.earnedTotal).toFixed(1)}`);
  return `M${[...top, ...bottom].join('L')}Z`;
});

const yTicks = computed(() => {
  const count = 4;
  return Array.from({length: count + 1}, (_, i) => {
    const value = (maxGold.value / count) * i;
    return {value, y: y(value), label: value.toLocaleString(locale.value)};
  });
});

const xTicks = computed(() => {
  const totalMinutes = Math.floor(maxTime.value / 60);
  const every = totalMinutes > 25 ? 5 : totalMinutes > 12 ? 2 : 1;
  const ticks = [];
  for (let minute = every; minute <= totalMinutes; minute += every) ticks.push({minute, x: x(minute * 60)});
  return ticks;
});
</script>
