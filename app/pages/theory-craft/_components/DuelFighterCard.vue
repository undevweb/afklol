<template>
  <UCard>
    <div class="space-y-3">
      <div class="flex items-center gap-3">
        <img
            v-if="champion"
            :src="champion.avatar"
            :alt="champion.name"
            class="size-14 rounded-sm af-ring object-cover"
        >
        <div v-else class="size-14 rounded-sm af-ring grid place-items-center bg-elevated">
          <UIcon name="i-lucide-user-round" class="size-7 text-muted"/>
        </div>
        <div class="min-w-0">
          <p class="text-xs uppercase tracking-wider" :class="side === 'a' ? 'text-primary' : 'text-secondary'">
            {{ t(side === 'a' ? 'theory.duel.blue' : 'theory.duel.red') }}
          </p>
          <p class="truncate font-display text-lg text-highlighted">{{ champion?.name ?? t('theory.duel.noChampion') }}</p>
          <p v-if="champion && !champion.stats" class="text-xs text-error">{{ t('theory.duel.noStats') }}</p>
        </div>
        <UIcon v-if="loading" name="i-lucide-loader-circle" class="ml-auto size-5 animate-spin text-muted"/>
      </div>

      <UFormField :label="t('theory.duel.champion')">
        <USelectMenu
            :model-value="championKey ?? undefined"
            :items="championOptions"
            value-key="value"
            :placeholder="t('theory.duel.pickChampion')"
            :search-input="{placeholder: t('theory.duel.search')}"
            class="w-full"
            @update:model-value="(key: number | undefined) => championKey = key ?? null"
        />
      </UFormField>

      <UFormField :label="t('theory.duel.level', {level})">
        <div class="flex items-center gap-3">
          <USlider v-model="level" :min="1" :max="MAX_LEVEL" :step="1" class="flex-1"/>
          <UInputNumber v-model="level" :min="1" :max="MAX_LEVEL" class="w-28"/>
        </div>
      </UFormField>

      <UFormField :label="t('theory.duel.items', {count: itemKeys.length, max: MAX_ITEMS})">
        <USelectMenu
            :model-value="itemKeys"
            :items="itemOptions"
            value-key="value"
            multiple
            :placeholder="t('theory.duel.pickItems')"
            :search-input="{placeholder: t('theory.duel.search')}"
            class="w-full"
            @update:model-value="setItems"
        />
      </UFormField>

      <ul v-if="itemKeys.length" class="flex flex-wrap gap-2">
        <li v-for="key in itemKeys" :key="key">
          <button
              type="button"
              class="group relative size-11 rounded-sm af-ring overflow-hidden focus-visible:outline-2 focus-visible:outline-primary"
              :title="`${itemName(key)} — ${t('theory.duel.removeItem')}`"
              :aria-label="`${itemName(key)} — ${t('theory.duel.removeItem')}`"
              @click="removeItem(key)"
          >
            <img :src="itemImage(key)" :alt="itemName(key)" class="size-full object-cover">
            <span class="absolute inset-0 grid place-items-center bg-black/60 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <UIcon name="i-lucide-x" class="size-5 text-white"/>
            </span>
          </button>
        </li>
      </ul>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import {MAX_ITEMS, MAX_LEVEL} from '~/utils/functions/duel';
import type {ChampionInterface, ChampionSummaryInterface} from '~/utils/interfaces/ChampionInterface';
import type {ItemInterface} from '~/utils/interfaces/ItemInterface';

const props = defineProps<{
  side: 'a' | 'b';
  champions: ChampionSummaryInterface[];
  items: ItemInterface[];
  champion: ChampionInterface | null;
  loading: boolean;
}>();

const championKey = defineModel<number | null>('championKey', {required: true});
const level = defineModel<number>('level', {required: true});
const itemKeys = defineModel<number[]>('itemKeys', {required: true});

const {t} = useI18n();

const championOptions = computed(() => props.champions.map((c) => ({
  label: c.name,
  value: c.key,
  avatar: {src: c.avatar, alt: c.name},
})));

const itemOptions = computed(() => props.items.map((item) => ({
  label: `${plain(item.name)} · ${item.gold.total}`,
  value: item.key,
  avatar: {src: item.image, alt: plain(item.name)},
})));

/** Les noms de Data Dragon peuvent contenir des balises ; on n'affiche que le texte. */
function plain(text: string): string {
  return text.replace(/<[^>]*>/g, '').trim();
}

const byKey = computed(() => new Map(props.items.map((item) => [item.key, item])));
const itemName = (key: number) => plain(byKey.value.get(key)?.name ?? String(key));
const itemImage = (key: number) => byKey.value.get(key)?.image ?? '';

function setItems(keys: number[]) {
  itemKeys.value = keys.slice(0, MAX_ITEMS);
}

function removeItem(key: number) {
  itemKeys.value = itemKeys.value.filter((k) => k !== key);
}
</script>
