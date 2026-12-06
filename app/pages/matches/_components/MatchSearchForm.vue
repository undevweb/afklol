<template>
  <div class="relative">
    <form class="flex flex-col sm:flex-row gap-2" @submit.prevent="submit">
      <div class="flex-1 relative">
        <UInput
            ref="input"
            v-model="riotId"
            :placeholder="tagRequired ? $t('match.search.placeholderTag') : $t('match.search.placeholder')"
            icon="i-lucide-search"
            size="lg"
            class="w-full"
            :ui="{ root: 'w-full' }"
            autocomplete="off"
            role="combobox"
            aria-autocomplete="list"
            :aria-expanded="open"
            @focus="focused = true"
            @blur="closeLater"
            @keydown="onKey"
        />
        <ul
            v-if="open"
            class="absolute z-20 left-0 right-0 mt-1 rounded-md border border-default bg-default shadow-lg overflow-hidden"
            role="listbox"
            :aria-label="$t('match.search.suggestions')"
        >
          <li
              v-for="(item, index) in suggestions"
              :key="`${item.gameName}#${item.tagLine}`"
              role="option"
              :aria-selected="index === active"
              class="flex items-center gap-3 px-3 py-2 cursor-pointer"
              :class="index === active ? 'bg-elevated' : 'hover:bg-elevated'"
              @mousedown.prevent="pick(item)"
              @mousemove="active = index"
          >
            <img v-if="icon(item)" :src="icon(item)" alt="" class="size-8 rounded-full bg-elevated" loading="lazy">
            <div v-else class="size-8 rounded-full bg-elevated"/>
            <span class="flex-1 truncate">
              <span class="text-highlighted font-medium">{{ item.gameName }}</span><span class="text-muted">#{{ item.tagLine }}</span>
            </span>
            <span v-if="item.summonerLevel" class="text-xs text-muted">{{ $t('match.search.level', {level: item.summonerLevel}) }}</span>
            <span class="text-xs text-muted uppercase">{{ item.platform }}</span>
          </li>
        </ul>
      </div>
      <USelect v-model="platform" :items="platformItems" value-key="value" label-key="label" size="lg" class="sm:w-60"/>
      <UButton type="submit" :label="$t('match.search.submit')" icon="i-lucide-search" size="lg" :disabled="!valid" :loading="loading"/>
    </form>
    <p v-if="riotId && !valid" class="text-xs text-warning mt-1">
      {{ tagRequired ? $t('match.search.invalidTag') : $t('match.search.invalid') }}
    </p>
    <p v-else-if="!tagRequired" class="text-xs text-muted mt-1">{{ $t('match.search.tagHint') }}</p>
  </div>
</template>

<script setup lang="ts">
import {PLATFORMS} from "~/utils/consts/platforms";
import {isSearchable, suggestionQuery, withTagSeparator} from "~/utils/functions/riotSearch";
import {profileIcon} from "~/utils/functions/match";
import {useMatchStore} from "~/stores/MatchStore";
import type {PlayerSuggestionInterface} from "~/utils/interfaces/MatchInterface";

const {t} = useI18n();
const matchStore = useMatchStore();
const platformItems = computed(() => PLATFORMS.map((p) => ({value: p.value, label: t(`match.regions.${p.value}`)})));
const props = defineProps<{ initialRiotId: string; initialPlatform: string; loading: boolean; tagRequired: boolean }>();
const emit = defineEmits<{ search: [riotId: string, platform: string] }>();

const riotId = ref(props.initialRiotId);
const platform = ref(props.initialPlatform);
const input = ref<{ inputRef?: HTMLInputElement } | null>(null);
const suggestions = ref<PlayerSuggestionInterface[]>([]);
const focused = ref(false);
const active = ref(-1);
let timer: ReturnType<typeof setTimeout> | undefined;
let requestId = 0;

watch(() => props.initialRiotId, (value) => riotId.value = value);
watch(() => props.initialPlatform, (value) => platform.value = value);

// Un pseudo seul n'a pas été trouvé : le champ passe en « pseudo#tag », curseur après le « # ».
watch(() => props.tagRequired, (required) => {
  if (required) {
    riotId.value = withTagSeparator(riotId.value);
    nextTick(() => input.value?.inputRef?.focus());
  }
});

const valid = computed(() => isSearchable(riotId.value, props.tagRequired));
const open = computed(() => focused.value && suggestions.value.length > 0);
const icon = (item: PlayerSuggestionInterface) => profileIcon(matchStore.staticData?.version ?? '', item.profileIconId);

// Suggestions : après une courte pause de frappe, la dernière réponse seule compte.
watch([riotId, platform], ([value, region]) => {
  clearTimeout(timer);
  const query = suggestionQuery(value);

  if (!query) {
    suggestions.value = [];
    return;
  }

  timer = setTimeout(async () => {
    const id = ++requestId;
    const found = await matchStore.fetchSuggestions(query, region);

    if (id === requestId && focused.value) {
      suggestions.value = found;
      active.value = -1;
    }
  }, 200);
});

onMounted(() => matchStore.fetchStatic());
onBeforeUnmount(() => clearTimeout(timer));

function closeLater() {
  setTimeout(() => focused.value = false, 100);
}

function onKey(event: KeyboardEvent) {
  if (!open.value) return;

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    active.value = (active.value + step + suggestions.value.length) % suggestions.value.length;
  } else if (event.key === 'Enter' && active.value >= 0) {
    event.preventDefault();
    pick(suggestions.value[active.value]!);
  } else if (event.key === 'Escape') {
    focused.value = false;
  }
}

function pick(item: PlayerSuggestionInterface) {
  riotId.value = `${item.gameName}#${item.tagLine}`;
  platform.value = item.platform;
  suggestions.value = [];
  emit('search', riotId.value, platform.value);
}

function submit() {
  if (valid.value) {
    suggestions.value = [];
    emit('search', riotId.value.trim(), platform.value);
  }
}
</script>
