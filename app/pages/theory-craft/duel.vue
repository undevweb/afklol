<template>
  <div class="space-y-4">
    <UAlert v-if="loadFailed" color="error" variant="soft" icon="i-lucide-triangle-alert" :title="t('theory.duel.loadFailed')"/>

    <div class="grid gap-4 lg:grid-cols-2">
      <DuelFighterCard
          v-model:champion-key="fighters.a.championKey"
          v-model:level="fighters.a.level"
          v-model:item-keys="fighters.a.itemKeys"
          side="a"
          :champions="championItems"
          :items="items"
          :champion="champions.a"
          :loading="loading.a"
      />
      <DuelFighterCard
          v-model:champion-key="fighters.b.championKey"
          v-model:level="fighters.b.level"
          v-model:item-keys="fighters.b.itemKeys"
          side="b"
          :champions="championItems"
          :items="items"
          :champion="champions.b"
          :loading="loading.b"
      />
    </div>

    <UCard v-if="!statsA || !statsB">
      <p class="py-6 text-center text-sm text-muted">{{ t('theory.duel.pickTwo') }}</p>
    </UCard>

    <template v-else>
      <DuelResult
          :result="result"
          :stats-a="statsA"
          :stats-b="statsB"
          :name-a="champions.a?.name ?? ''"
          :name-b="champions.b?.name ?? ''"
      />
      <div class="grid gap-4 lg:grid-cols-2">
        <DuelSpellPanel
            v-if="champions.a"
            side="a"
            :champion="champions.a"
            :caster-stats="statsA"
            :target-stats="statsB"
            :target-name="champions.b?.name ?? ''"
        />
        <DuelSpellPanel
            v-if="champions.b"
            side="b"
            :champion="champions.b"
            :caster-stats="statsB"
            :target-stats="statsA"
            :target-name="champions.a?.name ?? ''"
        />
      </div>
      <DuelStatsTable
          :stats-a="statsA"
          :stats-b="statsB"
          :name-a="champions.a?.name ?? ''"
          :name-b="champions.b?.name ?? ''"
      />
    </template>

    <p class="text-xs text-muted">{{ t('theory.duel.limits') }}</p>
  </div>
</template>

<script setup lang="ts">
import {useChampionStore} from '~/stores/ChampionStore';
import {useItemStore} from '~/stores/ItemStore';
import DuelFighterCard from './_components/DuelFighterCard.vue';
import DuelResult from './_components/DuelResult.vue';
import DuelSpellPanel from './_components/DuelSpellPanel.vue';
import DuelStatsTable from './_components/DuelStatsTable.vue';
import {computeStats, MAX_ITEMS, simulateDuel, type FighterStats} from '~/utils/functions/duel';
import type {ChampionInterface} from '~/utils/interfaces/ChampionInterface';

type Side = 'a' | 'b';

const {t, locale} = useI18n();
const championStore = useChampionStore();
const itemStore = useItemStore();

const fighters = reactive<Record<Side, {championKey: number | null; level: number; itemKeys: number[]}>>({
  a: {championKey: null, level: 11, itemKeys: []},
  b: {championKey: null, level: 11, itemKeys: []},
});
const champions = shallowReactive<Record<Side, ChampionInterface | null>>({a: null, b: null});
const loading = reactive<Record<Side, boolean>>({a: false, b: false});
const loadFailed = ref(false);

const championItems = computed(() => championStore.catalog);
const items = computed(() => itemStore.buildable);

async function loadChampion(side: Side) {
  const key = fighters[side].championKey;
  if (key === null) {
    champions[side] = null;
    return;
  }
  loading[side] = true;
  const champion = await championStore.fetchOne(key);
  // Le choix a pu changer pendant le chargement.
  if (fighters[side].championKey === key) {
    champions[side] = champion;
  }
  loading[side] = false;
}

async function loadCatalogs() {
  const [championsOk, itemsOk] = await Promise.all([championStore.fetchCatalog(), itemStore.fetchCatalog()]);
  loadFailed.value = !championsOk || !itemsOk;
}

function statsOf(side: Side): FighterStats | null {
  const base = champions[side]?.stats;
  if (!base) return null;
  const chosen = fighters[side].itemKeys
      .map((key) => itemStore.getByKey(key))
      .filter((item) => item !== null)
      .slice(0, MAX_ITEMS)
      .map((item) => item.stats);
  return computeStats(base, fighters[side].level, chosen);
}

const statsA = computed(() => statsOf('a'));
const statsB = computed(() => statsOf('b'));
const result = computed(() => (statsA.value && statsB.value ? simulateDuel(statsA.value, statsB.value) : null));

watch(() => fighters.a.championKey, () => loadChampion('a'));
watch(() => fighters.b.championKey, () => loadChampion('b'));
// Langue changée : les fiches et objets rechargés portent les noms de la nouvelle langue.
watch(locale, async () => {
  await loadCatalogs();
  await Promise.all([loadChampion('a'), loadChampion('b')]);
});

onMounted(loadCatalogs);
</script>
