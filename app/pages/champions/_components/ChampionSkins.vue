<template>
  <UCard :ui="{ root: 'h-full', body: 'p-0 sm:p-0 h-full flex flex-col sm:flex-row' }">
    <!-- Scène : l'illustration (ou la vidéo) du skin, avec flèches, nom, prix et chromas. -->
    <div class="relative flex-1 min-h-64 min-w-0 bg-black overflow-hidden rounded-l-sm">
      <iframe
          v-if="showVideo && videoUrl"
          :src="videoUrl"
          :title="$t('champions.skins.videoTitle')"
          class="absolute inset-0 size-full"
          allowfullscreen
          referrerpolicy="strict-origin-when-cross-origin"
      />
      <template v-else>
        <!-- L'illustration est montrée en entier (jamais rognée) ; le même visuel, flouté, remplit les marges. -->
        <img :src="splashOf(selected)" alt="" aria-hidden="true" class="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl">
        <img :src="splashOf(selected)" :alt="selected.name" class="absolute inset-0 size-full object-contain">
      </template>

      <div v-if="!showVideo" class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
        <p class="font-display text-lg font-bold tracking-wide">{{ selected.name }}</p>
        <div class="flex flex-wrap items-center gap-2 mt-1">
          <span v-if="selected.price" class="inline-flex items-center gap-1 text-sm">
            <img src="/images/RP_icon.webp" alt="RP" class="size-4">{{ selected.price }}
          </span>
          <UBadge v-for="chroma in selected.chromas" :key="chroma.id" :label="chromaLabel(chroma.name)" color="neutral" variant="subtle" size="sm" />
        </div>
      </div>

      <template v-if="!showVideo">
        <UButton icon="i-lucide-chevron-left" size="xl" color="neutral" variant="solid" class="absolute left-2 top-1/2 -translate-y-1/2 bg-[#f0e6d2] text-[#1a1408] ring-1 ring-primary shadow-lg hover:bg-white" :aria-label="$t('champions.skins.previous')" @click="step(-1)" />
        <UButton icon="i-lucide-chevron-right" size="xl" color="neutral" variant="solid" class="absolute right-2 top-1/2 -translate-y-1/2 bg-[#f0e6d2] text-[#1a1408] ring-1 ring-primary shadow-lg hover:bg-white" :aria-label="$t('champions.skins.next')" @click="step(1)" />
      </template>

      <div class="absolute right-2 top-2 flex gap-2">
        <UButton v-if="videoUrl" :icon="showVideo ? 'i-lucide-image' : 'i-lucide-video'" :label="showVideo ? $t('champions.skins.illustration') : $t('champions.skins.video')" color="neutral" variant="solid" class="bg-[#f0e6d2] text-[#1a1408] ring-1 ring-primary shadow-lg hover:bg-white" @click="showVideo = !showVideo" />
        <UButton icon="i-lucide-maximize" :label="$t('champions.skins.fullscreen')" color="neutral" variant="solid" class="bg-[#f0e6d2] text-[#1a1408] ring-1 ring-primary shadow-lg hover:bg-white" @click="gallery = true" />
      </div>
      <span class="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-xs text-white">{{ index + 1 }} / {{ skins.length }}</span>
    </div>

    <!-- Vignettes (colonne à droite sur grand écran) : le skin choisi reste centré. -->
    <div ref="strip" class="flex shrink-0 gap-2 overflow-auto p-2 sm:w-28 sm:flex-col">
      <button
          v-for="(skin, i) in skins"
          :key="skin.id"
          type="button"
          :data-index="i"
          :title="skin.name"
          :class="['shrink-0 w-24 sm:w-full overflow-hidden rounded-sm border-2 transition', i === index ? 'border-primary shadow-[0_0_12px_var(--af-glow)]' : 'border-transparent opacity-70 hover:opacity-100']"
          @click="go(i)"
      >
        <img :src="skin.splashart" :alt="skin.name" class="w-full aspect-[1215/717] object-cover" loading="lazy">
      </button>
    </div>
  </UCard>

  <!-- Portfolio plein écran : grande image, navigation clavier, grille de tous les skins. -->
  <UModal v-model:open="gallery" fullscreen :title="champion.name" :description="selected.name">
    <template #body>
      <div class="flex h-full flex-col gap-3">
        <div class="relative flex-1 min-h-0">
          <img :src="splashOf(selected)" :alt="selected.name" class="size-full object-contain">
          <UButton icon="i-lucide-chevron-left" color="neutral" class="absolute left-2 top-1/2 -translate-y-1/2" :aria-label="$t('champions.skins.previous')" @click="step(-1)" />
          <UButton icon="i-lucide-chevron-right" color="neutral" class="absolute right-2 top-1/2 -translate-y-1/2" :aria-label="$t('champions.skins.next')" @click="step(1)" />
          <p class="absolute inset-x-0 bottom-0 text-center font-bold text-white drop-shadow">{{ selected.name }} ({{ index + 1 }} / {{ skins.length }})</p>
        </div>
        <div class="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-10 gap-2 max-h-40 overflow-y-auto">
          <button v-for="(skin, i) in skins" :key="skin.id" type="button" :title="skin.name" :class="['overflow-hidden rounded border-2', i === index ? 'border-primary shadow-[0_0_12px_var(--af-glow)]' : 'border-transparent']" @click="go(i)">
            <img :src="skin.splashart" :alt="skin.name" class="w-full" loading="lazy">
          </button>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import type {ChampionInterface} from "~/utils/interfaces/ChampionInterface";
import {youtubeEmbedUrl} from "~/utils/functions/youtube";

const props = defineProps<{ champion: ChampionInterface }>();
const emit = defineEmits<{ (e: 'selectSplash', splash: string): void }>();

// Les apparences arrivent triées par numéro : la première est l'apparence de base.
const skins = computed(() => props.champion.skins);
const index = ref(0);
const showVideo = ref(false);
const gallery = ref(false);
const strip = ref<HTMLElement | null>(null);

const selected = computed(() => skins.value[index.value]!);
const videoUrl = computed(() => youtubeEmbedUrl(selected.value.video));

// L'API donne l'image de chargement ; l'illustration plein cadre porte le même nom dans `splash/`.
const splashOf = (skin: { splashart: string }) => skin.splashart.replace('/loading/', '/splash/');
/** « Ahri Dynastie (Rubis) » → « Rubis » : le nom du skin est déjà affiché. */
const chromaLabel = (name: string) => name.match(/\(([^)]+)\)\s*$/)?.[1] ?? name;

function go(i: number) {
  index.value = i;
  showVideo.value = false;
}

function step(delta: number) {
  go((index.value + delta + skins.value.length) % skins.value.length);
}

watch(index, () => {
  emit('selectSplash', splashOf(selected.value));
  strip.value?.querySelector<HTMLElement>(`[data-index="${index.value}"]`)?.scrollIntoView({behavior: 'smooth', inline: 'center', block: 'center'});
}, {immediate: true});

defineShortcuts({
  arrowleft: () => step(-1),
  arrowright: () => step(1),
});
</script>
