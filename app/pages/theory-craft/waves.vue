<template>
  <div class="space-y-4">
    <UCard>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end">
        <UFormField :label="t('theory.waves.duration')">
          <USelect v-model="endMinutes" :items="durationItems" class="w-full"/>
        </UFormField>
        <UFormField :label="t('theory.waves.supers')" :hint="t('theory.waves.supersHint')">
          <USelect v-model="superCount" :items="superItems" class="w-full"/>
        </UFormField>
        <UFormField :label="t('theory.waves.superFrom')">
          <UInputNumber
              v-model="superFromMinute"
              :min="0"
              :max="endMinutes"
              :disabled="superCount === 0"
              class="w-full"
          />
        </UFormField>
        <UButton
            icon="i-lucide-rotate-ccw"
            variant="subtle"
            color="neutral"
            :disabled="missed.size === 0"
            @click="reset"
        >{{ t('theory.waves.reset') }}</UButton>
      </div>
    </UCard>

    <WavesSummary :summary="summary" :lost-by-kind="lost" :minutes="endMinutes"/>

    <UCard>
      <WavesChart :results="results"/>
    </UCard>

    <WavesTable
        :results="results"
        :missed="missed"
        @toggle-minion="toggleMinion"
        @toggle-wave="toggleWave"
        @toggle-kind="toggleKind"
    />

    <p class="text-xs text-muted">
      {{ t('theory.waves.source') }}
      <ULink to="https://wiki.leagueoflegends.com/en-us/Minion" target="_blank" class="text-primary">wiki.leagueoflegends.com</ULink>
    </p>
  </div>
</template>

<script setup lang="ts">
import WavesSummary from './_components/WavesSummary.vue';
import WavesChart from './_components/WavesChart.vue';
import WavesTable from './_components/WavesTable.vue';
import {
  buildWaves,
  computeFarm,
  lostByKind,
  pruneMissed,
  setMissed,
  summarizeFarm,
  type MinionKind,
} from '~/utils/functions/minionWaves';

const {t} = useI18n();

const endMinutes = ref(15);
const superCount = ref<0 | 1 | 2>(0);
const superFromMinute = ref(20);
/** Clés des sbires que tu laisses passer ; un nouvel ensemble à chaque changement. */
const missed = ref<Set<string>>(new Set());

const durationItems = [10, 15, 20, 25, 30, 40].map((value) => ({value, label: `${value} min`}));
const superItems = computed(() => [
  {value: 0, label: t('theory.waves.supersNone')},
  {value: 1, label: t('theory.waves.supersOne')},
  {value: 2, label: t('theory.waves.supersTwo')},
]);

const waves = computed(() => buildWaves({
  endSeconds: endMinutes.value * 60,
  supers: {count: superCount.value, fromSeconds: (superFromMinute.value ?? 0) * 60},
}));
const results = computed(() => computeFarm(waves.value, missed.value));
const summary = computed(() => summarizeFarm(results.value));
const lost = computed(() => lostByKind(waves.value, missed.value));

// Une vague qui disparaît ou change de composition emporte ses clés.
watch(waves, (next) => {
  missed.value = pruneMissed(missed.value, next);
});

function toggleMinion(key: string) {
  missed.value = setMissed(missed.value, [key], !missed.value.has(key));
}

/** Vague entière : si tout est pris on la rate, sinon on la reprend. */
function toggleWave(keys: string[]) {
  const allMissed = keys.every((key) => missed.value.has(key));
  missed.value = setMissed(missed.value, keys, !allMissed);
}

function toggleKind(kind: MinionKind) {
  const keys = waves.value.flatMap((wave) => wave.minions).filter((m) => m.kind === kind).map((m) => m.key);
  const allMissed = keys.length > 0 && keys.every((key) => missed.value.has(key));
  missed.value = setMissed(missed.value, keys, !allMissed);
}

function reset() {
  missed.value = new Set();
}
</script>
