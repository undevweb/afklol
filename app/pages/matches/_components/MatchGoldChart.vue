<template>
  <section class="space-y-2">
    <div class="flex flex-wrap items-center gap-2">
      <h3 class="af-heading text-base">{{ $t(metric === 'gold' ? 'match.chart.gold' : 'match.chart.xp') }}</h3>
      <UButton
          v-for="option in METRICS"
          :key="option.value"
          size="xs"
          color="neutral"
          :variant="metric === option.value ? 'solid' : 'outline'"
          :label="$t(option.label)"
          @click="metric = option.value"
      />
      <span :class="['ml-auto font-semibold tabular-nums', current >= 0 ? 'text-blue-500' : 'text-red-500']">
        {{ current >= 0 ? $t('match.teams.blue') : $t('match.teams.red') }} +{{ Math.abs(Math.round(current)).toLocaleString(locale) }}
      </span>
    </div>

    <!-- Le tracé est un SVG étiré (traits non déformés) ; les icônes sont des éléments HTML posés en % par-dessus. -->
    <div
        ref="area"
        class="relative h-56 rounded-md border border-default bg-elevated/30 cursor-pointer select-none"
        @click="onClick"
    >
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" class="absolute inset-0 size-full">
        <line x1="0" x2="1000" :y1="zeroY" :y2="zeroY" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="4 4"
              vector-effect="non-scaling-stroke"/>
        <polyline :points="fullPoints" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-width="2"
                  vector-effect="non-scaling-stroke"/>
        <polygon :points="areaPoints" :fill="lineColor" fill-opacity="0.18"/>
        <polyline :points="playedPoints" fill="none" stroke-width="2.5" :stroke="lineColor"
                  vector-effect="non-scaling-stroke"/>
        <line :x1="cursorX" :x2="cursorX" y1="0" y2="100" stroke="currentColor" stroke-opacity="0.6"
              vector-effect="non-scaling-stroke"/>
      </svg>

      <span class="absolute left-1 top-0.5 text-[10px] text-muted">+{{ compact(scale) }}</span>
      <span class="absolute left-1 bottom-0.5 text-[10px] text-muted">−{{ compact(scale) }}</span>
      <span
          v-for="minute in minutes"
          :key="minute"
          class="absolute bottom-0.5 -translate-x-1/2 text-[10px] text-muted"
          :style="{ left: `${(minute * 60000 / maxTime) * 100}%` }"
      >{{ minute }}'</span>

      <div
          v-for="marker in markers"
          :key="marker.key"
          class="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          :style="{ left: `${marker.left}%`, top: `${marker.top}%` }"
      >
        <div
            v-if="marker.icon"
            :class="['rounded-full p-0.5 shadow', marker.team === BLUE_TEAM ? 'bg-blue-600' : 'bg-red-600']"
            :title="marker.title"
        >
          <UIcon :name="marker.icon" class="size-3 text-white block"/>
        </div>
        <div v-else :class="['size-1.5 rounded-full', marker.team === BLUE_TEAM ? 'bg-blue-500' : 'bg-red-500']"/>
      </div>
    </div>
    <p class="text-xs text-muted">{{ $t('match.chart.hint') }}</p>
  </section>
</template>

<script setup lang="ts">
import {BLUE_TEAM, compact, differenceAt, eventCategory, formatClock, teamDifference} from "~/utils/functions/match";
import type {EventCategory} from "~/utils/functions/match";
import type {MatchInterface, TimelineEventInterface, TimelineInterface} from "~/utils/interfaces/MatchInterface";

const props = defineProps<{
  match: MatchInterface;
  timeline: TimelineInterface;
  time: number;
  maxTime: number;
  enabled: Set<EventCategory>;
  /** Équipe auteure et icône d'un évènement (calculées par la carte, qui les partage). */
  teamOfEvent: (event: TimelineEventInterface) => number;
  iconOf: (event: TimelineEventInterface) => string;
  describe: (event: TimelineEventInterface) => string;
}>();
const emit = defineEmits<{ seek: [ms: number] }>();

const {locale} = useI18n();
const METRICS = [{value: 'gold', label: 'match.chart.metricGold'}, {value: 'xp', label: 'match.chart.metricXp'}] as const;
const metric = ref<'gold' | 'xp'>('gold');
const area = ref<HTMLElement | null>(null);

const teamById = computed(() => new Map(props.match.participants.map((p) => [p.participantId, p.teamId])));
const series = computed(() =>
    teamDifference(props.timeline.frames, (id) => teamById.value.get(id) ?? BLUE_TEAM, metric.value));

/** Les ordonnées vont de −scale à +scale (arrondi à 1000) ; l'écart nul est au milieu. */
const scale = computed(() =>
    Math.max(1000, Math.ceil(Math.max(...series.value.map((point) => Math.abs(point.diff))) / 1000) * 1000));
const zeroY = 50;
const x = (t: number) => (t / props.maxTime) * 1000;
const y = (diff: number) => 50 - (diff / scale.value) * 50;

const fullPoints = computed(() => series.value.map((p) => `${x(p.t)},${y(p.diff)}`).join(' '));
const cursorX = computed(() => x(Math.min(props.time, props.maxTime)));
const current = computed(() => differenceAt(series.value, props.time));
/** Bleu quand les bleus mènent, rouge quand ce sont les rouges. */
const lineColor = computed(() => current.value >= 0 ? 'rgb(59 130 246)' : 'rgb(239 68 68)');

/** Le tracé jusqu'à l'instant courant, avec un dernier point interpolé pour qu'il avance en continu. */
const playedPoints = computed(() => {
  const played = series.value.filter((point) => point.t <= props.time).map((p) => `${x(p.t)},${y(p.diff)}`);

  return [...played, `${cursorX.value},${y(current.value)}`].join(' ');
});
const areaPoints = computed(() => `0,${zeroY} ${playedPoints.value} ${cursorX.value},${zeroY}`);

const minutes = computed(() => {
  const step = props.maxTime > 40 * 60000 ? 10 : 5;

  return Array.from({length: Math.floor(props.maxTime / 60000 / step)}, (_, i) => (i + 1) * step);
});

/** Les évènements déjà passés, posés sur la courbe à leur date. Les objectifs et tourelles ont une icône, les kills un point. */
const markers = computed(() => props.timeline.events
    .filter((event) => event.t <= props.time && event.type !== 'WARD_PLACED' && event.type !== 'WARD_KILL')
    .filter((event) => !event.type.startsWith('ITEM_') && props.enabled.has(eventCategory(event)))
    .map((event, index) => ({
      key: `${index}-${event.t}`,
      left: (event.t / props.maxTime) * 100,
      top: y(differenceAt(series.value, event.t)),
      team: props.teamOfEvent(event),
      icon: event.type === 'CHAMPION_KILL' ? '' : props.iconOf(event),
      title: `${formatClock(event.t / 1000)} · ${props.describe(event)}`,
    })));

function onClick(event: MouseEvent) {
  const box = area.value?.getBoundingClientRect();

  if (box) emit('seek', ((event.clientX - box.left) / box.width) * props.maxTime);
}
</script>
