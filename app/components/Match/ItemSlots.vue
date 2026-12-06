<template>
  <div class="flex items-center gap-0.5">
    <template v-for="(id, index) in items" :key="index">
      <img
          v-if="id && src(id)"
          :src="src(id)"
          :alt="name(id)"
          :title="name(id)"
          :style="{ width: `${size}px`, height: `${size}px` }"
          class="rounded-sm bg-elevated"
          :class="index === 6 ? 'rounded-full ml-0.5' : ''"
          loading="lazy"
      >
      <div
          v-else
          :style="{ width: `${size}px`, height: `${size}px` }"
          class="rounded-sm bg-elevated/60"
          :class="index === 6 ? 'rounded-full ml-0.5' : ''"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import {itemIcon} from "~/utils/functions/match";
import {useMatchStore} from "~/stores/MatchStore";

/** Les 6 objets puis le trinket. */
withDefaults(defineProps<{ items: number[]; size?: number }>(), {size: 28});

const matchStore = useMatchStore();
const version = computed(() => matchStore.staticData?.version ?? '');
const src = (id: number) => itemIcon(version.value, id);
const name = (id: number) => {
  const item = matchStore.staticData?.items[id];

  return item ? `${item.name} (${item.gold} or)` : `Objet ${id}`;
};
</script>
