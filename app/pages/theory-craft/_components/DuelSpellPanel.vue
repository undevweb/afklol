<template>
  <UCard>
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="font-display text-sm uppercase tracking-wider" :class="side === 'a' ? 'text-primary' : 'text-secondary'">
          {{ t('theory.duel.spells.title', {caster: champion.name, target: targetName}) }}
        </h2>
        <UFormField :label="t('theory.duel.spells.targetHealth', {percent: targetHealthPercent})" class="w-full sm:w-56">
          <USlider v-model="targetHealthPercent" :min="5" :max="100" :step="5"/>
        </UFormField>
      </div>

      <ul class="flex flex-wrap gap-3" role="tablist" :aria-label="t('theory.duel.spells.pick')">
        <li v-for="spell in spells" :key="spell.slot">
          <button
              type="button"
              role="tab"
              :aria-selected="selected === spell.slot"
              :title="`${spell.slot} — ${spell.name}`"
              class="relative size-14 rounded-sm overflow-hidden transition focus-visible:outline-2 focus-visible:outline-primary"
              :class="selected === spell.slot ? 'af-ring ring-2 ring-primary' : 'af-ring opacity-70 hover:opacity-100'"
              @click="selected = spell.slot"
          >
            <img :src="spell.image" :alt="spell.name" class="size-full object-cover">
            <span class="absolute bottom-0 right-0 bg-black/70 px-1 text-xs font-semibold text-white">{{ spell.slot }}</span>
            <span v-if="!spell.damage" class="absolute inset-0 grid place-items-center bg-black/55" :title="t('theory.duel.spells.noDamage')">
              <UIcon name="i-lucide-ban" class="size-5 text-white/80"/>
            </span>
          </button>
        </li>
      </ul>

      <div v-if="current" class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-medium text-highlighted">{{ current.name }}</p>
          <div v-if="current.damage" class="flex items-center gap-2 text-sm">
            <span class="text-muted">{{ t('theory.duel.spells.rank') }}</span>
            <UButton
                v-for="rank in current.damage.maxRank"
                :key="rank"
                size="xs"
                :variant="rankOf(current) === rank ? 'solid' : 'subtle'"
                color="neutral"
                :aria-pressed="rankOf(current) === rank"
                @click="ranks[current.slot] = rank"
            >{{ rank }}</UButton>
          </div>
        </div>

        <p v-if="!current.damage" class="text-sm text-muted">{{ t('theory.duel.spells.noDamage') }}</p>
        <template v-else-if="result">
          <ul class="space-y-1.5">
            <li v-for="c in result.components" :key="c.id" class="grid grid-cols-[1fr_auto] items-center gap-x-3 text-sm tabular-nums">
              <UCheckbox
                  :model-value="c.counted"
                  :label="componentLabel(c.id)"
                  @update:model-value="(on: boolean | 'indeterminate') => toggleComponent(current!, c.id, on === true)"
              >
                <template #label>
                  <span class="flex items-center gap-2">
                    <span class="inline-block size-2.5 rounded-full" :class="TYPE_DOT[c.type]"/>
                    <span :class="c.counted ? 'text-default' : 'text-muted line-through'">{{ componentLabel(c.id) }}</span>
                    <span class="text-xs text-muted">{{ t(`theory.duel.spells.type.${c.type}`) }}</span>
                  </span>
                </template>
              </UCheckbox>
              <span class="text-right" :class="c.counted ? '' : 'opacity-60'">
                <strong class="text-highlighted">{{ fmt(c.dealt) }}</strong>
                <span class="text-xs text-muted"> / {{ fmt(c.raw) }}</span>
              </span>
            </li>
          </ul>
          <p class="text-xs text-muted">{{ t('theory.duel.spells.componentsHint') }}</p>
          <div class="rounded-sm border border-default p-3 text-center">
            <p class="font-display text-2xl" :class="result.kills ? 'text-error' : 'text-highlighted'">
              {{ fmt(result.dealt) }} <span class="text-sm text-muted">{{ t('theory.duel.spells.dealt') }}</span>
            </p>
            <p class="text-sm text-muted">
              {{ t('theory.duel.spells.percent', {percent: fmt(result.percentOfTargetHealth)}) }}
              <span v-if="result.kills" class="font-semibold text-error"> · {{ t('theory.duel.spells.kills') }}</span>
            </p>
          </div>
        </template>
      </div>

      <div v-if="combo" class="flex flex-wrap items-center justify-between gap-2 border-t border-default pt-3 text-sm">
        <span class="text-muted">{{ t('theory.duel.spells.combo') }}</span>
        <span class="tabular-nums">
          <strong class="text-highlighted">{{ fmt(combo.dealt) }}</strong>
          <span class="text-muted"> · {{ t('theory.duel.spells.percent', {percent: fmt(combo.percentOfTargetHealth)}) }}</span>
          <span v-if="combo.kills" class="font-semibold text-error"> · {{ t('theory.duel.spells.kills') }}</span>
        </span>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type {FighterStats} from '~/utils/functions/duel';
import {defaultExcluded, defaultSpellRank, spellDamage} from '~/utils/functions/spellDamage';
import type {ChampionInterface, SpellInterface, SpellSlot} from '~/utils/interfaces/ChampionInterface';

const props = defineProps<{
  side: 'a' | 'b';
  champion: ChampionInterface;
  casterStats: FighterStats;
  targetStats: FighterStats;
  targetName: string;
}>();

const {t, locale} = useI18n();

const TYPE_DOT = {physical: 'bg-error', magic: 'bg-secondary', true: 'bg-highlighted'} as const;

const SLOT_ORDER: SpellSlot[] = ['Q', 'W', 'E', 'R'];
const spells = computed(() => props.champion.spells
    .filter((s) => s.slot !== 'passive')
    .sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)));
const selected = ref<SpellSlot>('Q');
/** Rangs choisis à la main ; sans choix, le rang suit le niveau du champion. */
const ranks = reactive<Partial<Record<SpellSlot, number>>>({});
const targetHealthPercent = ref(100);
/** Composantes décochées à la main, par sort ; sans choix, seules les variantes sont écartées. */
const excludedBySlot = reactive<Partial<Record<SpellSlot, string[]>>>({});

// Un autre champion : on repart de zéro.
watch(() => props.champion.key, () => {
  for (const key of Object.keys(ranks)) delete ranks[key as SpellSlot];
  for (const key of Object.keys(excludedBySlot)) delete excludedBySlot[key as SpellSlot];
  selected.value = 'Q';
});

const current = computed<SpellInterface | null>(() => spells.value.find((s) => s.slot === selected.value) ?? spells.value[0] ?? null);

function rankOf(spell: SpellInterface): number {
  const max = spell.damage?.maxRank ?? 5;
  return ranks[spell.slot] ?? defaultSpellRank(spell.slot, props.casterStats.level, max);
}

function excludedOf(spell: SpellInterface): Set<string> {
  const chosen = excludedBySlot[spell.slot];
  return chosen ? new Set(chosen) : defaultExcluded(spell.damage);
}

function toggleComponent(spell: SpellInterface, id: string, counted: boolean) {
  const next = excludedOf(spell);
  if (counted) next.delete(id);
  else next.add(id);
  excludedBySlot[spell.slot] = [...next];
}

/** « QEdgeDamage » → « Edge Damage » : les identifiants de formule servent de libellé, sans traduction. */
function componentLabel(id: string): string {
  return id.replace(/^[QWER](?=[A-Z])/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').trim();
}

function damageOf(spell: SpellInterface) {
  const rank = rankOf(spell);
  // Ultime pas encore appris : aucun dégât.
  if (rank < 1) return null;
  return spellDamage(spell.damage, {rank, caster: props.casterStats, target: props.targetStats, targetHealthPercent: targetHealthPercent.value, excluded: excludedOf(spell)});
}

const result = computed(() => (current.value ? damageOf(current.value) : null));

/** Tous les sorts qui font des dégâts, une fois chacun, aux rangs affichés. */
const combo = computed(() => {
  const all = spells.value.map(damageOf).filter((r) => r !== null);
  if (all.length < 2) return null;
  const dealt = all.reduce((sum, r) => sum + r.dealt, 0);
  const healthLeft = props.targetStats.health * (targetHealthPercent.value / 100);
  return {dealt, percentOfTargetHealth: (dealt / props.targetStats.health) * 100, kills: dealt >= healthLeft};
});

const fmt = (value: number) => Math.round(value).toLocaleString(locale.value);
</script>
