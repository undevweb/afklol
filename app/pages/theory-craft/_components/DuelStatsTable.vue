<template>
  <UCard :ui="{body: 'p-0 sm:p-0'}">
    <div class="border-b border-default p-3 sm:p-4">
      <h2 class="font-display text-sm uppercase tracking-wider text-highlighted">{{ t('theory.duel.statsTitle') }}</h2>
    </div>
    <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 px-3 py-2 sm:px-4 text-xs uppercase tracking-wider text-muted border-b border-default">
      <span class="text-right text-primary">{{ nameA || t('theory.duel.blue') }}</span>
      <span/>
      <span class="text-secondary">{{ nameB || t('theory.duel.red') }}</span>
    </div>
    <ul class="divide-y divide-default">
      <li
          v-for="row in rows"
          :key="row.key"
          class="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 px-3 py-1.5 sm:px-4 text-sm tabular-nums"
      >
        <span class="text-right" :class="valueClass(row, 'a')">{{ row.a }}</span>
        <span class="min-w-24 text-center text-xs text-muted">{{ t(`theory.duel.stat.${row.key}`) }}</span>
        <span :class="valueClass(row, 'b')">{{ row.b }}</span>
      </li>
    </ul>
  </UCard>
</template>

<script setup lang="ts">
import type {FighterStats} from '~/utils/functions/duel';

const props = defineProps<{
  statsA: FighterStats;
  statsB: FighterStats;
  nameA: string;
  nameB: string;
}>();

const {t, locale} = useI18n();

interface Row {
  key: string;
  a: string;
  b: string;
  /** Qui est en tête, ou null (égalité, ou stat sans sens de « mieux »). */
  better: 'a' | 'b' | null;
}

const fmt = (value: number, digits = 0) => value.toLocaleString(locale.value, {maximumFractionDigits: digits, minimumFractionDigits: 0});
const pct = (value: number) => `${fmt(value)} %`;

function row(key: string, a: number, b: number, format: (v: number) => string, lowerIsBetter = false): Row {
  const diff = a - b;
  const better = Math.abs(diff) < 1e-9 ? null : (diff > 0) !== lowerIsBetter ? 'a' : 'b';
  return {key, a: format(a), b: format(b), better};
}

const rows = computed<Row[]>(() => {
  const a = props.statsA;
  const b = props.statsB;
  return [
    row('health', a.health, b.health, (v) => fmt(v)),
    row('healthRegen', a.healthRegen * 5, b.healthRegen * 5, (v) => fmt(v, 1)),
    row('attackDamage', a.attackDamage, b.attackDamage, (v) => fmt(v)),
    row('abilityPower', a.abilityPower, b.abilityPower, (v) => fmt(v)),
    row('attackSpeed', a.attackSpeed, b.attackSpeed, (v) => fmt(v, 2)),
    row('critChance', a.critChance, b.critChance, pct),
    row('critDamage', 200 + a.critDamage, 200 + b.critDamage, pct),
    row('armor', a.armor, b.armor, (v) => fmt(v)),
    row('magicResist', a.magicResist, b.magicResist, (v) => fmt(v)),
    row('lethality', a.lethality, b.lethality, (v) => fmt(v)),
    row('armorPenetrationPercent', a.armorPenetrationPercent, b.armorPenetrationPercent, pct),
    row('lifeSteal', a.lifeSteal + a.omnivamp, b.lifeSteal + b.omnivamp, pct),
    row('abilityHaste', a.abilityHaste, b.abilityHaste, (v) => fmt(v)),
    row('moveSpeed', a.moveSpeed, b.moveSpeed, (v) => fmt(v)),
    row('attackRange', a.attackRange, b.attackRange, (v) => fmt(v)),
  ];
});

function valueClass(r: Row, side: 'a' | 'b') {
  return r.better === side ? 'font-semibold text-highlighted' : 'text-muted';
}
</script>
