<template>
  <section class="space-y-3">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h2 class="af-heading text-xl">{{ $t('match.map.title') }}</h2>
      <div class="flex flex-wrap gap-1.5">
        <UButton
            v-for="category in EVENT_CATEGORIES"
            :key="category"
            size="xs"
            :variant="enabled.has(category) ? 'solid' : 'outline'"
            color="neutral"
            :label="$t(`match.categories.${category}`)"
            @click="toggle(category)"
        />
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,40rem)_1fr]">
      <div>
        <!-- La carte : les icônes sont placées en % de l'image, y inversé (le jeu monte, l'image descend). -->
        <div ref="mapEl" class="relative aspect-square w-full rounded-sm ring-1 ring-primary/40 overflow-hidden bg-neutral-900 select-none">
          <img :src="image" alt="Carte" class="absolute inset-0 size-full" draggable="false">

          <div
              v-for="marker in markers"
              :key="marker.key"
              class="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              :style="{ left: `${marker.left}%`, top: `${marker.top}%`, opacity: marker.opacity }"
          >
            <div :class="['rounded-full p-1 shadow', marker.team === BLUE_TEAM ? 'bg-blue-600' : 'bg-red-600']" :title="marker.title">
              <UIcon :name="marker.icon" class="size-3.5 text-white block"/>
            </div>
          </div>

          <div
              v-for="player in players"
              :key="player.participantId"
              class="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              :style="{ left: `${player.left}%`, top: `${player.top}%`, width: '5.5%' }"
          >
            <img
                :src="player.icon"
                :alt="player.name"
                :title="player.name"
                :class="[
                  'w-full aspect-square rounded-full object-cover bg-neutral-800 ring-2',
                  player.team === BLUE_TEAM ? 'ring-blue-500' : 'ring-red-500',
                  player.highlight ? 'outline-2 outline-yellow-400 outline-offset-1' : '',
                ]"
            >
          </div>
        </div>

        <p class="text-xs text-muted mt-1">
          Positions toutes les minutes, interpolées entre deux images. Les balises sont placées à la position de leur poseur.
        </p>
      </div>

      <!-- Score à l'instant courant et fil des évènements -->
      <div class="min-w-0 flex flex-col gap-2">
        <div class="flex items-center justify-between hex-panel px-3 py-2 text-xs sm:text-sm gap-2">
          <span class="font-semibold text-blue-500">{{ $t('match.map.score', {team: $t('match.teams.blue'), kills: score[BLUE_TEAM].kills, gold: compact(score[BLUE_TEAM].gold)}) }}</span>
          <span class="font-semibold text-red-500">{{ $t('match.map.scoreRight', {team: $t('match.teams.red'), kills: score[RED_TEAM].kills, gold: compact(score[RED_TEAM].gold)}) }}</span>
        </div>

        <ul class="text-sm space-y-0.5 overflow-y-auto max-h-96 lg:max-h-[34rem] pr-1">
          <li v-for="(event, index) in listedEvents" :key="index">
            <button
                type="button"
                :class="[
                  'w-full text-left rounded px-2 py-1 flex gap-2 items-baseline hover:bg-elevated',
                  event.t <= time ? '' : 'opacity-40',
                ]"
                @click="seek(event.t - 2000)"
            >
              <span class="tabular-nums text-xs text-muted shrink-0">{{ formatClock(event.t / 1000) }}</span>
              <span :class="teamOfEvent(event) === BLUE_TEAM ? 'text-blue-500' : 'text-red-500'">●</span>
              <span class="min-w-0">{{ describe(event) }}</span>
            </button>
          </li>
          <li v-if="listedEvents.length === 0" class="text-muted text-center py-4">{{ $t('match.map.noEvents') }}</li>
        </ul>
      </div>
    </div>

    <!-- Frise de temps -->
    <div class="hex-panel p-3 space-y-2">
      <div class="relative">
        <input
            v-model.number="time"
            type="range"
            min="0"
            :max="maxTime"
            step="100"
            class="w-full accent-primary"
            :aria-label="$t('match.map.position')"
        >
        <div class="relative h-3 mx-[7px] pointer-events-none">
          <span
              v-for="(event, index) in tickEvents"
              :key="index"
              :class="['absolute top-0 w-0.5 rounded', teamOfEvent(event) === BLUE_TEAM ? 'bg-blue-500' : 'bg-red-500', event.type === 'CHAMPION_KILL' ? 'h-1.5' : 'h-3']"
              :style="{ left: `${(event.t / maxTime) * 100}%` }"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UButton
            :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'"
            :label="playing ? $t('match.map.pause') : $t('match.map.play')"
            @click="togglePlay"
        />
        <UButton icon="i-lucide-rotate-ccw" variant="outline" color="neutral" :aria-label="$t('match.map.restart')" @click="seek(0)"/>
        <UButton icon="i-lucide-chevron-left" variant="outline" color="neutral" :aria-label="$t('match.map.back10')" @click="seek(time - 10000)"/>
        <UButton icon="i-lucide-chevron-right" variant="outline" color="neutral" :aria-label="$t('match.map.forward10')" @click="seek(time + 10000)"/>
        <span class="tabular-nums font-mono text-sm px-2">{{ formatClock(time / 1000) }} / {{ formatClock(maxTime / 1000) }}</span>
        <div class="flex items-center gap-1 ml-auto">
          <span class="text-xs text-muted mr-1">{{ $t('match.map.speed') }}</span>
          <UButton
              v-for="option in SPEEDS"
              :key="option"
              size="xs"
              :variant="speed === option ? 'solid' : 'outline'"
              color="neutral"
              :label="`×${option}`"
              @click="speed = option"
          />
        </div>
      </div>
    </div>

    <MatchGoldChart
        :match="match"
        :timeline="timeline"
        :time="time"
        :max-time="maxTime"
        :enabled="enabled"
        :team-of-event="teamOfEvent"
        :icon-of="iconOf"
        :describe="describe"
        @seek="seek"
    />

    <MatchPlayersTable :match="match" :timeline="timeline" :time="time" :highlight-puuid="highlightPuuid"/>
  </section>
</template>

<script setup lang="ts">
import {
  BLUE_TEAM, EVENT_CATEGORIES, RED_TEAM, championIcon, compact, describeEvent, eventCategory, formatClock, mapImage,
  isMapEvent, mapSize, positionAt, toMapPercent,
} from "~/utils/functions/match";
import type {EventCategory} from "~/utils/functions/match";
import MatchGoldChart from "./MatchGoldChart.vue";
import MatchPlayersTable from "./MatchPlayersTable.vue";
import type {MatchInterface, TimelineEventInterface, TimelineInterface} from "~/utils/interfaces/MatchInterface";

const props = defineProps<{
  match: MatchInterface;
  timeline: TimelineInterface;
  version: string;
  highlightPuuid: string;
}>();

/** Secondes de jeu écoulées par seconde réelle. */
const SPEEDS = [1, 5, 10, 30, 60];
/** Combien de temps (ms de jeu) un marqueur reste visible avant de s'estomper. */
const FADE_MS: Record<EventCategory, number> = {kills: 12000, objectives: 25000, buildings: 25000, wards: 20000};

const time = ref(0);
const playing = ref(false);
const speed = ref(10);
const enabled = ref(new Set<EventCategory>(['kills', 'objectives', 'buildings']));

const size = computed(() => mapSize(props.match.mapId) ?? 14820);
const image = computed(() => mapImage(props.version, props.match.mapId));
const maxTime = computed(() => Math.max(
    props.timeline.frames.at(-1)?.t ?? 0,
    mapEvents.value.at(-1)?.t ?? 0,
    props.match.duration * 1000,
));

/** Les évènements dessinés sur la carte (les achats d'objets ne servent qu'au tableau des joueurs). */
const mapEvents = computed(() => props.timeline.events.filter(isMapEvent));

const {t} = useI18n();
const byId = computed(() => new Map(props.match.participants.map((p) => [p.participantId, p])));
const nameOf = (id?: number) => {
  const p = id ? byId.value.get(id) : undefined;

  return p ? `${p.riotId.split('#')[0]} (${p.championName})` : t('match.events.game');
};
const teamOfParticipant = (id?: number) => (id ? byId.value.get(id)?.teamId : undefined) ?? BLUE_TEAM;

/** L'équipe « auteure » : tueuse, ou celle qui prend l'objectif ; pour un bâtiment, l'adversaire de celle qui le perd. */
function teamOfEvent(event: TimelineEventInterface): number {
  switch (event.type) {
    case 'BUILDING_KILL':
    case 'TURRET_PLATE_DESTROYED':
      return event.teamId === BLUE_TEAM ? RED_TEAM : BLUE_TEAM;
    case 'ELITE_MONSTER_KILL':
      return event.teamId ?? teamOfParticipant(event.killerId);
    case 'WARD_PLACED':
      return teamOfParticipant(event.creatorId);
    default:
      return teamOfParticipant(event.killerId);
  }
}

const describe = (event: TimelineEventInterface) => describeEvent(event, nameOf, t);

function iconOf(event: TimelineEventInterface): string {
  switch (event.type) {
    case 'CHAMPION_KILL': return 'i-lucide-swords';
    case 'ELITE_MONSTER_KILL':
      if (event.monsterType === 'BARON_NASHOR') return 'i-lucide-crown';
      if (event.monsterType === 'DRAGON') return 'i-lucide-flame';
      return 'i-lucide-bug';
    case 'BUILDING_KILL':
    case 'TURRET_PLATE_DESTROYED': return 'i-lucide-castle';
    default: return 'i-lucide-eye';
  }
}

const visibleEvents = computed(() => mapEvents.value.filter((event) => enabled.value.has(eventCategory(event))));
const listedEvents = computed(() => visibleEvents.value.filter((event) => event.type !== 'WARD_PLACED' || enabled.value.has('wards')));
const tickEvents = computed(() => visibleEvents.value.filter((event) => eventCategory(event) !== 'wards'));

/** Un évènement sans position (balise) prend celle de son auteur à cet instant. */
function eventPosition(event: TimelineEventInterface): { x: number; y: number } | null {
  if (event.x !== undefined && event.y !== undefined) return {x: event.x, y: event.y};

  const author = event.creatorId ?? event.killerId;

  return author ? positionAt(props.timeline.frames, author, event.t) : null;
}

const markers = computed(() => {
  const found: {
    key: string; left: number; top: number; opacity: number; icon: string; team: number; title: string;
  }[] = [];

  mapEvents.value.forEach((event, index) => {
    const category = eventCategory(event);
    const age = time.value - event.t;

    if (!enabled.value.has(category) || age < 0 || age > FADE_MS[category]) return;

    const position = eventPosition(event);
    if (!position) return;

    found.push({
      key: `${index}`,
      ...toMapPercent(position.x, position.y, size.value),
      opacity: Math.max(0.15, 1 - age / FADE_MS[category]),
      icon: iconOf(event),
      team: teamOfEvent(event),
      title: `${formatClock(event.t / 1000)} · ${describe(event)}`,
    });
  });

  return found;
});

const players = computed(() => props.match.participants.flatMap((p) => {
  const position = positionAt(props.timeline.frames, p.participantId, time.value);

  return position ? [{
    participantId: p.participantId,
    team: p.teamId,
    name: `${p.riotId} — ${p.championName}`,
    icon: championIcon(props.version, p.championName),
    highlight: p.puuid === props.highlightPuuid,
    ...toMapPercent(position.x, position.y, size.value),
  }] : [];
}));

/** Kills cumulés et or total par équipe à l'instant courant (or : dernière image déjà passée). */
const score = computed(() => {
  const totals: Record<number, { kills: number; gold: number }> = {
    [BLUE_TEAM]: {kills: 0, gold: 0}, [RED_TEAM]: {kills: 0, gold: 0},
  };

  mapEvents.value.forEach((event) => {
    if (event.type === 'CHAMPION_KILL' && event.t <= time.value) {
      totals[teamOfParticipant(event.killerId)].kills++;
    }
  });

  const frame = [...props.timeline.frames].reverse().find((candidate) => candidate.t <= time.value);
  frame?.players.forEach((p) => {
    totals[teamOfParticipant(p.participantId)].gold += p.gold;
  });

  return totals;
});

function toggle(category: EventCategory) {
  const next = new Set(enabled.value);
  if (!next.delete(category)) next.add(category);
  enabled.value = next;
}

function seek(ms: number) {
  time.value = Math.min(maxTime.value, Math.max(0, ms));
}

function togglePlay() {
  if (!playing.value && time.value >= maxTime.value) {
    time.value = 0;
  }

  playing.value = !playing.value;
}

// Lecture : une image d'animation à la fois, le temps de jeu avance de `speed` secondes par seconde réelle.
let frameHandle = 0;
let lastStamp = 0;

function tick(stamp: number) {
  const elapsed = Math.min(100, stamp - lastStamp);

  lastStamp = stamp;
  time.value = Math.min(maxTime.value, time.value + elapsed * speed.value);

  if (time.value >= maxTime.value) {
    playing.value = false;
    return;
  }

  frameHandle = requestAnimationFrame(tick);
}

watch(playing, (isPlaying) => {
  cancelAnimationFrame(frameHandle);

  if (isPlaying) {
    lastStamp = performance.now();
    frameHandle = requestAnimationFrame(tick);
  }
});

onBeforeUnmount(() => cancelAnimationFrame(frameHandle));
</script>
