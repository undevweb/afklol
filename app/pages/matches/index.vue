<template>
  <div class="max-w-6xl mx-auto p-4 space-y-4">
    <div>
      <h1 class="af-heading text-2xl">Historique de parties</h1>
      <div class="af-ornament -ml-1"/>
    </div>

    <MatchSearchForm
        :initial-riot-id="riotId"
        :initial-platform="platform"
        :loading="loading"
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
        Sur ces {{ summary.total }} parties : {{ summary.wins }} victoires, {{ summary.total - summary.wins }} défaites
        ({{ summary.rate }} %) · KDA moyen {{ summary.kda }}
      </p>

      <p v-if="history.matches.length === 0" class="text-center text-muted py-8">Aucune partie trouvée.</p>

      <div class="space-y-2">
        <MatchRow v-for="match in history.matches" :key="match.matchId" :match="match"/>
      </div>

      <div v-if="history.hasMore" class="text-center">
        <UButton label="Charger plus de parties" variant="outline" :loading="loadingMore" @click="loadMore"/>
      </div>
    </template>

    <p v-else class="text-center text-muted py-12">
      Saisis un Riot ID et choisis la région pour voir les dernières parties d'un joueur.
    </p>
  </div>
</template>

<script setup lang="ts">
import MatchSearchForm from "./_components/MatchSearchForm.vue";
import MatchRow from "./_components/MatchRow.vue";
import {useMatchStore} from "~/stores/MatchStore";
import type {MatchHistoryInterface} from "~/utils/interfaces/MatchInterface";

const PAGE = 10;
const route = useRoute();
const router = useRouter();
const matchStore = useMatchStore();

const riotId = computed(() => String(route.query.riotId ?? ''));
const platform = computed(() => String(route.query.platform ?? 'euw1'));

const history = ref<MatchHistoryInterface | null>(null);
const loading = ref(false);
const loadingMore = ref(false);
const error = ref<{ title: string; description: string; color: 'warning' | 'error' } | null>(null);

const summary = computed(() => {
  const played = history.value?.matches.filter((match) => !match.remake) ?? [];
  if (played.length === 0) return null;

  const wins = played.filter((match) => match.player.win).length;
  const kills = played.reduce((sum, m) => sum + m.player.kills + m.player.assists, 0);
  const deaths = played.reduce((sum, m) => sum + m.player.deaths, 0);

  return {total: played.length, wins, rate: Math.round((wins / played.length) * 100), kda: deaths ? (kills / deaths).toFixed(2) : 'Parfait'};
});

function search(newRiotId: string, newPlatform: string) {
  localStorage.setItem('afklol.matches.search', JSON.stringify({riotId: newRiotId, platform: newPlatform}));
  router.push({query: {riotId: newRiotId, platform: newPlatform}});
}

function explain(status: number | undefined, data: { message?: string; retryAfter?: number } | undefined) {
  const code = data?.message;

  if (code === 'PLAYER_NOT_FOUND') {
    return {title: 'Joueur introuvable', description: 'Aucun compte Riot avec ce Riot ID : vérifie l’orthographe et le tag.', color: 'warning' as const};
  }
  if (status === 429) {
    return {title: 'Trop de demandes', description: `Riot limite le débit : réessaie dans ${data?.retryAfter ?? 'quelques'} secondes.`, color: 'warning' as const};
  }

  return {title: 'Service indisponible', description: 'L’API Riot ne répond pas pour le moment, réessaie plus tard.', color: 'error' as const};
}

watch([riotId, platform], async ([id, region]) => {
  history.value = null;
  error.value = null;

  if (!id) {
    return;
  }

  loading.value = true;
  await matchStore.fetchStatic();
  const res = await matchStore.fetchHistory(id, region, 0, PAGE);

  if (res.success) {
    history.value = res.data;
  } else {
    error.value = explain(res.status, res.data);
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

useSeoMeta({title: () => history.value ? `${history.value.account.gameName} — Parties — AFKLOL` : 'Historique de parties — AFKLOL'});
</script>
