<template>
  <div class="max-w-6xl mx-auto p-4 space-y-4">
    <div>
      <h1 class="af-heading text-2xl">{{ $t('match.history.title') }}</h1>
      <div class="af-ornament -ml-1"/>
    </div>

    <MatchSearchForm
        :initial-riot-id="shownRiotId"
        :initial-platform="platform"
        :loading="loading"
        :tag-required="tagRequired"
        @search="search"
    />

    <div v-if="loading && !history" class="p-8 text-center text-muted">
      <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin"/>
    </div>

    <UAlert
        v-else-if="error"
        :color="error.color"
        variant="soft"
        :title="error.title"
        :description="error.description"
    />

    <template v-else-if="history">
      <div class="flex items-baseline gap-2">
        <h2 class="text-xl font-semibold text-highlighted">{{ history.account.gameName }}<span class="text-muted">#{{ history.account.tagLine }}</span></h2>
        <span class="text-sm text-muted uppercase">{{ history.platform }}</span>
      </div>

      <p v-if="summary" class="text-sm text-muted">
        {{ $t('match.history.summary', {total: summary.total, wins: summary.wins, losses: summary.total - summary.wins, rate: summary.rate, kda: summary.kda}) }}
      </p>

      <p v-if="history.matches.length === 0" class="text-center text-muted py-8">{{ $t('match.history.none') }}</p>

      <div class="space-y-2">
        <MatchRow v-for="match in history.matches" :key="match.matchId" :match="match"/>
      </div>

      <div v-if="history.hasMore" class="text-center">
        <UButton :label="$t('match.history.more')" variant="outline" :loading="loadingMore" @click="loadMore"/>
      </div>
    </template>

    <p v-else class="text-center text-muted py-12">
      {{ $t('match.history.prompt') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import MatchSearchForm from "./_components/MatchSearchForm.vue";
import MatchRow from "./_components/MatchRow.vue";
import {useMatchStore} from "~/stores/MatchStore";
import type {MatchHistoryInterface} from "~/utils/interfaces/MatchInterface";

const {t} = useI18n();
const PAGE = 10;
const route = useRoute();
const router = useRouter();
const matchStore = useMatchStore();

const riotId = computed(() => String(route.query.riotId ?? ''));
const platform = computed(() => String(route.query.platform ?? 'euw1'));

const history = ref<MatchHistoryInterface | null>(null);
/** Le pseudo seul n'a donné aucun compte : le champ passe en « pseudo#tag ». */
const tagRequired = ref(false);
/** Après un pseudo seul trouvé, le champ montre le Riot ID complet que l'API a résolu. */
const shownRiotId = computed(() => history.value ? `${history.value.account.gameName}#${history.value.account.tagLine}` : riotId.value);
const loading = ref(false);
const loadingMore = ref(false);
const error = ref<{ title: string; description: string; color: 'warning' | 'error' } | null>(null);

const summary = computed(() => {
  const played = history.value?.matches.filter((match) => !match.remake) ?? [];
  if (played.length === 0) return null;

  const wins = played.filter((match) => match.player.win).length;
  const kills = played.reduce((sum, m) => sum + m.player.kills + m.player.assists, 0);
  const deaths = played.reduce((sum, m) => sum + m.player.deaths, 0);

  return {total: played.length, wins, rate: Math.round((wins / played.length) * 100), kda: deaths ? (kills / deaths).toFixed(2) : t('match.perfect')};
});

function search(newRiotId: string, newPlatform: string) {
  localStorage.setItem('afklol.matches.search', JSON.stringify({riotId: newRiotId, platform: newPlatform}));
  router.push({query: {riotId: newRiotId, platform: newPlatform}});
}

function explain(status: number | undefined, data: { message?: string; retryAfter?: number } | undefined) {
  const code = data?.message;

  if (code === 'TAG_REQUIRED') {
    return {title: t('match.history.tagRequiredTitle'), description: t('match.history.tagRequiredText'), color: 'warning' as const};
  }
  if (code === 'PLAYER_NOT_FOUND') {
    return {title: t('match.history.notFoundTitle'), description: t('match.history.notFoundText'), color: 'warning' as const};
  }
  if (status === 429) {
    return {title: t('http.tooManyTitle'), description: t('match.history.rateLimitText', {seconds: data?.retryAfter ?? t('match.history.someSeconds')}), color: 'warning' as const};
  }

  return {title: t('match.history.unavailableTitle'), description: t('match.history.unavailableText'), color: 'error' as const};
}

watch([riotId, platform], async ([id, region]) => {
  history.value = null;
  error.value = null;
  tagRequired.value = false;

  if (!id) {
    return;
  }

  loading.value = true;
  await matchStore.fetchStatic();
  const res = await matchStore.fetchHistory(id, region, 0, PAGE);

  if (res.success) {
    history.value = res.data;
    // Le compte résolu (pseudo seul → Pseudo#TAG) remplace la saisie pour la prochaine visite.
    localStorage.setItem('afklol.matches.search', JSON.stringify({riotId: `${res.data.account.gameName}#${res.data.account.tagLine}`, platform: region}));
  } else {
    error.value = explain(res.status, res.data);
    tagRequired.value = res.data?.message === 'TAG_REQUIRED';
  }

  loading.value = false;
}, {immediate: true});

async function loadMore() {
  if (!history.value) return;

  loadingMore.value = true;
  const res = await matchStore.fetchHistory(riotId.value, platform.value, history.value.start + history.value.matches.length, PAGE);

  if (res.success) {
    history.value = {...res.data, start: 0, matches: [...history.value.matches, ...res.data.matches]};
  }

  loadingMore.value = false;
}

onMounted(() => {
  if (!riotId.value) {
    try {
      const saved = JSON.parse(localStorage.getItem('afklol.matches.search') ?? 'null');
      if (saved?.riotId) router.replace({query: {riotId: saved.riotId, platform: saved.platform}});
    } catch { /* mémoire locale illisible : on repart d'un formulaire vide */ }
  }
});

useSeoMeta({title: () => history.value ? t('match.history.seoTitle', {name: history.value.account.gameName}) : t('match.history.seoDefault')});
</script>
