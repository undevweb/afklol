<template>
  <div v-if="error" class="py-12 text-center text-muted">{{ $t('champions.theory.error') }}</div>
  <div v-else-if="!base || !stats" class="p-8 text-center text-muted">
    <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin" />
  </div>

  <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-12">
    <!-- Niveau et statistiques -->
    <UCard class="lg:col-span-5" :ui="{ body: 'p-4 sm:p-4 space-y-4' }">
      <div>
        <div class="flex items-center justify-between text-sm">
          <span class="font-display tracking-wider">{{ $t('champions.theory.level') }}</span>
          <span class="font-bold text-primary text-lg">{{ level }}</span>
        </div>
        <USlider v-model="level" :min="1" :max="MAX_LEVEL" :step="1" class="mt-2" />
      </div>

      <dl class="grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-1 text-sm">
        <template v-for="row in rows" :key="row.key">
          <dt class="text-muted">{{ $t(`champions.theory.stats.${row.key}`) }}</dt>
          <dd class="text-right font-semibold tabular-nums">{{ row.total }}</dd>
          <dd class="text-right text-xs tabular-nums w-14 self-center" :class="row.bonus ? 'text-primary' : 'text-muted/50'">
            {{ row.bonus ? `+${row.bonus}` : '—' }}
          </dd>
        </template>
      </dl>
    </UCard>

    <!-- Objets équipés -->
    <UCard class="lg:col-span-7" :ui="{ body: 'p-4 sm:p-4 space-y-4' }">
      <div class="flex items-center justify-between">
        <span class="font-display tracking-wider">{{ $t('champions.theory.items') }}</span>
        <span class="text-sm text-muted">
          {{ $t('champions.theory.cost') }} <span class="font-bold text-primary tabular-nums">{{ gold }}</span> {{ $t('theory.gold') }}
        </span>
      </div>

      <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <button
            v-for="(slot, index) in slots"
            :key="index"
            type="button"
            class="aspect-square rounded border border-default bg-elevated/40 hover:border-primary transition flex items-center justify-center"
            :title="slot?.name ?? $t('champions.theory.empty')"
            @click="slot ? unequip(index) : null"
        >
          <img v-if="slot" :src="itemImage(slot)" :alt="slot.name" class="size-full rounded" >
          <UIcon v-else name="i-lucide-plus" class="size-5 text-muted" />
        </button>
      </div>
      <p class="text-xs text-muted">{{ $t('champions.theory.hint') }}</p>

      <UInput v-model="search" icon="i-lucide-search" :placeholder="$t('champions.theory.search')" class="w-full" />

      <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1 max-h-72 overflow-y-auto pr-1">
        <li v-for="item in filteredItems" :key="item.id">
          <button
              type="button"
              class="w-full flex items-center gap-2 rounded p-1.5 text-left hover:bg-elevated disabled:opacity-40"
              :disabled="slots.every(Boolean)"
              @click="equip(item)"
          >
            <img :src="itemImage(item)" :alt="item.name" class="size-9 rounded shrink-0" loading="lazy" >
            <span class="min-w-0 flex-1">
              <span class="block text-sm truncate">{{ item.name }}</span>
              <span class="block text-xs text-muted truncate">{{ item.plaintext }}</span>
            </span>
            <span class="text-xs text-primary tabular-nums">{{ item.gold }}</span>
          </button>
        </li>
      </ul>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import type {ChampionInterface} from "~/utils/interfaces/ChampionInterface";
import {
  computeStats, ddragonLocale, MAX_ITEMS, MAX_LEVEL, parseItems, totalGold,
} from "~/utils/functions/championStats";
import type {BaseStatsInterface, ComputedStatsInterface, TheoryItemInterface} from "~/utils/functions/championStats";

const DDRAGON = 'https://ddragon.leagueoflegends.com';

const props = defineProps<{ champion: ChampionInterface }>();
const {locale} = useI18n();

const base = ref<BaseStatsInterface | null>(null);
const items = ref<TheoryItemInterface[]>([]);
const version = ref('');
const error = ref(false);
const level = ref(1);
const search = ref('');
const slots = ref<(TheoryItemInterface | null)[]>(Array.from({length: MAX_ITEMS}, () => null));

const equipped = computed(() => slots.value.filter((item): item is TheoryItemInterface => item !== null));
const stats = computed(() => base.value ? computeStats(base.value, level.value, equipped.value) : null);
const noItems = computed(() => base.value ? computeStats(base.value, level.value, []) : null);
const gold = computed(() => totalGold(equipped.value));

const itemImage = (item: TheoryItemInterface): string => `${DDRAGON}/cdn/${version.value}/img/item/${item.image}`;

const filteredItems = computed(() => {
  const wanted = search.value.trim().toLowerCase();

  return wanted ? items.value.filter((item) => item.name.toLowerCase().includes(wanted)) : items.value;
});

const equip = (item: TheoryItemInterface): void => {
  const free = slots.value.indexOf(null);

  if (free !== -1) {
    slots.value[free] = item;
  }
};

const unequip = (index: number): void => {
  slots.value[index] = null;
};

type StatKey = keyof ComputedStatsInterface;
const ROWS: { key: StatKey; digits: number; suffix?: string }[] = [
  {key: 'hp', digits: 0}, {key: 'mp', digits: 0}, {key: 'attackdamage', digits: 0}, {key: 'abilitypower', digits: 0},
  {key: 'armor', digits: 0}, {key: 'spellblock', digits: 0}, {key: 'attackspeed', digits: 2}, {key: 'crit', digits: 0, suffix: '%'},
  {key: 'movespeed', digits: 0}, {key: 'attackrange', digits: 0}, {key: 'hpregen', digits: 1}, {key: 'mpregen', digits: 1},
];

const rows = computed(() => ROWS.map(({key, digits, suffix = ''}) => {
  const total = stats.value![key];
  const delta = total - noItems.value![key];

  return {
    key,
    total: `${total.toFixed(digits)}${suffix}`,
    bonus: Math.abs(delta) > 1e-9 ? `${delta.toFixed(digits)}${suffix}` : '',
  };
}));

// Objets : une version et un catalogue par langue ; les stats du champion, par champion et par version.
const itemsCache = new Map<string, TheoryItemInterface[]>();
let versionCache = '';

const load = async (): Promise<void> => {
  error.value = false;
  base.value = null;

  try {
    versionCache ||= (await $fetch<string[]>(`${DDRAGON}/api/versions.json`))[0] ?? '';
    version.value = versionCache;

    const loc = ddragonLocale(locale.value);
    const [champion, catalog] = await Promise.all([
      $fetch<{ data: Record<string, { stats: BaseStatsInterface }> }>(`${DDRAGON}/cdn/${version.value}/data/${loc}/champion/${props.champion.id}.json`),
      itemsCache.has(loc)
          ? Promise.resolve(itemsCache.get(loc)!)
          : $fetch<{ data: Parameters<typeof parseItems>[0] }>(`${DDRAGON}/cdn/${version.value}/data/${loc}/item.json`)
              .then((json) => parseItems(json.data)),
    ]);

    itemsCache.set(loc, catalog);
    items.value = catalog;
    base.value = champion.data[props.champion.id]?.stats ?? null;
    error.value = base.value === null;
  } catch {
    error.value = true;
  }
};

onMounted(load);
watch(locale, load);
</script>
