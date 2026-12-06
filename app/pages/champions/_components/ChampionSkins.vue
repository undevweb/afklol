<template>
  <div class="space-y-6">
    <UCard>
      <p class="italic">{{ champion.lore }}</p>
    </UCard>

    <iframe
        v-if="videoUrl"
        :src="videoUrl"
        title="Présentation de l'apparence"
        class="w-full aspect-video rounded-xl border-4 border-default shadow-xl"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
    />

    <div v-if="selected?.chromas.length" class="flex flex-wrap items-center gap-2">
      <span class="text-sm font-bold">{{ $t('champions.chromas') }}</span>
      <UBadge v-for="chroma in selected.chromas" :key="chroma.id" :label="chromaLabel(chroma.name)" variant="subtle" />
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <button
          v-for="skin in champion.skins"
          :key="skin.id"
          type="button"
          :class="['relative overflow-hidden rounded-lg border-2 transition hover:shadow-xl', skin.id === selected?.id ? 'border-error' : 'border-transparent']"
          @click="select(skin)"
      >
        <img :src="skin.splashart" :alt="skin.name" class="w-full" loading="lazy">
        <span class="absolute inset-x-0 bottom-0 bg-black/60 text-white text-center text-xs p-1">
          <span class="block font-bold">{{ skin.name }}</span>
          <span v-if="skin.price" class="inline-flex items-center gap-1">
            <img src="/images/RP_icon.webp" alt="RP" class="size-4">{{ skin.price }}
          </span>
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {ChampionInterface, SkinInterface} from "~/utils/interfaces/ChampionInterface";
import {youtubeEmbedUrl} from "~/utils/functions/youtube";

/** « Ahri Dynastie (Rubis) » → « Rubis » : le nom du skin est déjà affiché au-dessus. */
const chromaLabel = (name: string) => name.match(/(([^)]+))s*$/)?.[1] ?? name;

const props = defineProps<{ champion: ChampionInterface }>();
const emit = defineEmits<{ (e: 'selectSplash', splash: string): void }>();

// Les apparences arrivent triées par clé : la première est l'apparence de base.
const selected = ref<SkinInterface | null>(null);
const videoUrl = computed(() => youtubeEmbedUrl(selected.value?.video));

function select(skin: SkinInterface) {
  selected.value = skin;
  // L'API donne l'image de chargement ; l'illustration plein cadre porte le même nom dans `splash/`.
  emit('selectSplash', skin.splashart.replace('/loading/', '/splash/'));
}

select(props.champion.skins[0]);
</script>
