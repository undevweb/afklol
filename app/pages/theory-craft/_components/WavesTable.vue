<template>
  <UCard :ui="{body: 'p-0 sm:p-0'}">
    <div class="space-y-2 border-b border-default p-3 sm:p-4">
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="font-display text-sm uppercase tracking-wider text-highlighted">{{ t('theory.table.title') }}</h2>
        <span class="text-xs text-muted">{{ t('theory.table.hint') }}</span>
      </div>
      <ul class="flex flex-wrap gap-2">
        <li v-for="kind in presentKinds" :key="kind">
          <UButton
              size="xs"
              variant="subtle"
              color="neutral"
              :icon="KIND_ICONS[kind]"
              :aria-label="t('theory.table.toggleKind', {kind: t(`theory.kinds.${kind}`)})"
              @click="emit('toggleKind', kind)"
          >{{ t(`theory.kinds.${kind}`) }} · {{ goldLabel(kind) }}</UButton>
        </li>
      </ul>
    </div>

    <div class="hidden md:grid grid-cols-[4.5rem_1fr_6rem_7rem_6rem] gap-3 px-4 py-2 text-xs uppercase tracking-wider text-muted border-b border-default">
      <span>{{ t('theory.table.wave') }}</span>
      <span>{{ t('theory.table.minions') }}</span>
      <span class="text-right">{{ t('theory.table.gold') }}</span>
      <span class="text-right">{{ t('theory.table.cumulative') }}</span>
      <span class="text-right">{{ t('theory.table.lost') }}</span>
    </div>

    <ol class="divide-y divide-default">
      <li
          v-for="r in results"
          :key="r.wave.number"
          class="grid grid-cols-[auto_1fr_auto] md:grid-cols-[4.5rem_1fr_6rem_7rem_6rem] items-center gap-x-3 gap-y-1 px-3 py-2 sm:px-4"
      >
        <button
            type="button"
            class="text-left rounded-sm px-1 -mx-1 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-primary"
            :title="t('theory.table.toggleWave')"
            @click="emit('toggleWave', r.wave.minions.map((m) => m.key))"
        >
          <span class="block font-display text-sm text-highlighted">#{{ r.wave.number }}</span>
          <span class="block text-xs text-muted tabular-nums">{{ formatClock(r.wave.time) }}</span>
        </button>

        <ul class="col-span-3 row-start-2 md:col-span-1 md:row-start-auto flex flex-wrap gap-1.5">
          <li v-for="minion in r.wave.minions" :key="minion.key">
            <button
                type="button"
                :aria-pressed="!missed.has(minion.key)"
                :title="`${t(`theory.kinds.${minion.kind}`)} · ${minion.gold} ${t('theory.gold')}`"
                class="inline-flex items-center gap-1 min-h-8 min-w-12 justify-center rounded-sm border px-1.5 text-xs tabular-nums transition focus-visible:outline-2 focus-visible:outline-primary"
                :class="missed.has(minion.key)
                  ? 'border-error/50 bg-error/10 text-muted line-through opacity-70'
                  : KIND_CLASSES[minion.kind]"
                @click="emit('toggleMinion', minion.key)"
            >
              <UIcon :name="KIND_ICONS[minion.kind]" class="size-3.5 shrink-0"/>
              {{ minion.gold }}
            </button>
          </li>
        </ul>

        <div class="col-start-3 row-start-1 md:col-start-auto md:row-start-auto text-right tabular-nums text-sm">
          <span class="text-primary">{{ r.earned }}</span>
          <span class="text-muted"> / {{ r.perfect }}</span>
        </div>
        <div class="hidden md:block text-right tabular-nums text-sm text-highlighted">
          {{ r.earnedTotal.toLocaleString(locale) }}
          <span class="block text-xs text-muted">/ {{ r.perfectTotal.toLocaleString(locale) }}</span>
        </div>
        <div class="hidden md:block text-right tabular-nums text-sm" :class="r.perfectTotal - r.earnedTotal > 0 ? 'text-error' : 'text-muted'">
          {{ r.perfectTotal - r.earnedTotal > 0 ? '−' : '' }}{{ r.perfectTotal - r.earnedTotal }}
        </div>
      </li>
    </ol>
  </UCard>
</template>

<script setup lang="ts">
import {formatClock, type MinionKind, type WaveResult} from '~/utils/functions/minionWaves';

const props = defineProps<{
  results: WaveResult[];
  missed: ReadonlySet<string>;
}>();

const emit = defineEmits<{
  toggleMinion: [key: string];
  toggleWave: [keys: string[]];
  toggleKind: [kind: MinionKind];
}>();

const {t, locale} = useI18n();

const KIND_ICONS: Record<MinionKind, string> = {
  super: 'i-lucide-crown',
  melee: 'i-lucide-sword',
  siege: 'i-lucide-bomb',
  caster: 'i-lucide-wand-sparkles',
};

const KIND_CLASSES: Record<MinionKind, string> = {
  melee: 'border-primary/50 bg-primary/10 text-primary hover:bg-primary/20',
  caster: 'border-secondary/50 bg-secondary/10 text-secondary hover:bg-secondary/20',
  siege: 'border-warning/60 bg-warning/10 text-warning hover:bg-warning/20',
  super: 'border-error/60 bg-error/10 text-highlighted hover:bg-error/20',
};

const presentKinds = computed(() => {
  const found = new Set<MinionKind>();
  for (const r of props.results) for (const m of r.wave.minions) found.add(m.kind);
  return (['melee', 'caster', 'siege', 'super'] as const).filter((kind) => found.has(kind));
});

/** Or d'un sbire du type, de sa première à sa dernière apparition (« 20 », « 50-62 »). */
function goldLabel(kind: MinionKind): string {
  const golds = props.results.flatMap((r) => r.wave.minions).filter((m) => m.kind === kind).map((m) => m.gold);
  const min = Math.min(...golds);
  const max = Math.max(...golds);
  return min === max ? `${min}` : `${min}–${max}`;
}
</script>
