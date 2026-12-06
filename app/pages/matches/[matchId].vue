<template>
  <div class="max-w-6xl mx-auto p-4 space-y-6">
    <UButton
        :to="backTo"
        icon="i-lucide-arrow-left"
        label="Historique"
        variant="ghost"
        color="neutral"
        size="sm"
    />

    <div v-if="loading" class="p-8 text-center text-muted">
      <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin"/>
    </div>

    <UAlert
        v-else-if="!match"
        color="warning"
        variant="soft"
        title="Partie introuvable"
        description="Cette partie n'existe pas ou Riot ne répond pas."
    />

    <template v-else>
      <header class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 class="af-heading text-2xl">{{ queueName(match.queueId, match.gameMode) }}</h1>
        <span class="text-muted">{{ formatClock(match.duration) }}</span>
        <span class="text-muted">{{ new Date(match.gameCreation).toLocaleString('fr-FR') }}</span>
        <span class="text-muted text-sm">Patch {{ match.version.split('.').slice(0, 2).join('.') }}</span>
      </header>

      <MatchScoreboard :match="match" :highlight-puuid="highlightPuuid"/>

      <MatchMap
          v-if="match && timeline && mapSize(match.mapId) && version"
          :match="match"
          :timeline="timeline"
          :version="version"
          :highlight-puuid="highlightPuuid"
      />
      <p v-else-if="timelineChecked" class="text-sm text-muted">
        La carte et la timeline ne sont pas disponibles pour cette partie.
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import MatchScoreboard from "./_components/MatchScoreboard.vue";
import MatchMap from "./_components/MatchMap.vue";
import {useMatchStore} from "~/stores/MatchStore";
import {formatClock, mapSize, queueName} from "~/utils/functions/match";
import type {MatchInterface, TimelineInterface} from "~/utils/interfaces/MatchInterface";

const route = useRoute();
const matchStore = useMatchStore();

const matchId = computed(() => String(route.params.matchId));
const highlightPuuid = computed(() => String(route.query.puuid ?? ''));
const loading = ref(true);
const match = ref<MatchInterface | null>(null);
const timeline = ref<TimelineInterface | null>(null);
const timelineChecked = ref(false);
const version = computed(() => matchStore.staticData?.version ?? '');

/** Retour à la recherche du joueur d'où l'on vient. */
const backTo = computed(() => {
  const player = match.value?.participants.find((p) => p.puuid === highlightPuuid.value);

  return player
      ? {path: '/matches', query: {riotId: player.riotId, platform: match.value?.platform}}
      : '/matches';
});

watch(matchId, async (id) => {
  loading.value = true;
  timelineChecked.value = false;
  timeline.value = null;

  const [, found] = await Promise.all([matchStore.fetchStatic(), matchStore.fetchMatch(id)]);
  match.value = found;
  loading.value = false;

  if (found) {
    timeline.value = await matchStore.fetchTimeline(id);
    timelineChecked.value = true;
  }
}, {immediate: true});

useSeoMeta({title: 'Partie — AFKLOL'});
</script>
