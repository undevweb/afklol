<template>
  <div class="flex items-center gap-1">
    <div class="flex flex-col gap-0.5">
      <img
          v-for="id in participant.summoners"
          :key="id"
          :src="spellSrc(id)"
          :alt="spellName(id)"
          :title="spellName(id)"
          :style="{ width: `${size}px`, height: `${size}px` }"
          class="rounded-sm bg-elevated"
          loading="lazy"
      >
    </div>
    <div class="flex flex-col gap-0.5">
      <img
          :src="runeSrc(participant.perks[0] ?? 0)"
          :alt="runeName(participant.perks[0] ?? 0)"
          :title="runeName(participant.perks[0] ?? 0)"
          :style="{ width: `${size}px`, height: `${size}px` }"
          class="rounded-full bg-neutral-900"
          loading="lazy"
      >
      <img
          :src="runeSrc(participant.subStyle)"
          :alt="runeName(participant.subStyle)"
          :title="runeName(participant.subStyle)"
          :style="{ width: `${size}px`, height: `${size}px` }"
          class="rounded-full bg-neutral-900 p-0.5"
          loading="lazy"
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import {runeIcon, spellIcon} from "~/utils/functions/match";
import {useMatchStore} from "~/stores/MatchStore";
import type {MatchParticipantInterface} from "~/utils/interfaces/MatchInterface";

withDefaults(defineProps<{ participant: MatchParticipantInterface; size?: number }>(), {size: 22});

const matchStore = useMatchStore();
const spellSrc = (id: number) => {
  const spell = matchStore.staticData?.summoners[id];

  return spell ? spellIcon(matchStore.staticData!.version, spell.image) : '';
};
const spellName = (id: number) => matchStore.staticData?.summoners[id]?.name ?? `Sort ${id}`;
const runeSrc = (id: number) => runeIcon(matchStore.staticData?.runes[id]?.icon ?? '');
const runeName = (id: number) => matchStore.staticData?.runes[id]?.name ?? `Rune ${id}`;
</script>
