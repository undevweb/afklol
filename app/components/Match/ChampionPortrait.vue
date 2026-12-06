<template>
  <div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
    <img
        v-if="src"
        :src="src"
        :alt="championName"
        :title="championName"
        class="size-full rounded-full object-cover bg-elevated"
        loading="lazy"
    >
    <div v-else class="size-full rounded-full bg-elevated"/>
    <span
        v-if="level"
        class="absolute -bottom-1 -right-1 rounded-full bg-neutral-900 text-white text-[10px] leading-none px-1 py-0.5"
    >{{ level }}</span>
  </div>
</template>

<script setup lang="ts">
import {championIcon} from "~/utils/functions/match";
import {useMatchStore} from "~/stores/MatchStore";

const props = withDefaults(defineProps<{ championName: string; level?: number; size?: number }>(), {
  level: 0,
  size: 48,
});

const matchStore = useMatchStore();
const src = computed(() => championIcon(matchStore.staticData?.version ?? '', props.championName));
</script>
