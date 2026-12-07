<template>
  <!-- En desktop la fiche occupe exactement l'écran moins l'en-tête et le pied de page (4rem) : aucun défilement de page. -->
  <div class="flex flex-col lg:flex-row lg:h-[calc(100dvh-var(--ui-header-height)-var(--af-footer-h))]">
    <ChampionPicker :selected-key="selectedKey" />

    <section class="flex-1 min-w-0 lg:overflow-y-auto">
      <div v-if="loading" class="p-8 text-center text-muted">
        <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin" />
      </div>

      <ChampionGrid v-else-if="!selectedKey" />

      <UAlert
          v-else-if="!champion"
          class="m-4 max-w-2xl"
          color="warning"
          variant="soft"
          :title="$t('champions.notFound.title')"
          :description="$t('champions.notFound.text')"
      />

      <div v-else :key="champion.key" class="relative">
        <!-- L'illustration de l'apparence choisie, en fond de fiche. -->
        <div
            v-if="splash"
            class="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
            :style="{ backgroundImage: `url('${splash}')` }"
        />

        <div class="relative p-4 space-y-4 max-w-[96rem] mx-auto">
          <ChampionHeader :champion="champion" />

          <UTabs v-model="tab" :items="tabs" :content="false" :ui="{ trigger: 'px-1.5 sm:px-3 text-xs sm:text-sm tracking-normal sm:tracking-wider', leadingIcon: 'hidden sm:block' }" />

          <!-- Tout tient sur un écran en largeur desktop ; en mobile, les blocs s'empilent. -->
          <div v-if="tab === 'presentation'" class="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-[minmax(0,5fr)_minmax(0,3fr)] lg:h-[calc(100dvh-17rem-var(--af-footer-h))] lg:min-h-[24rem]">
            <div class="min-w-0 lg:col-span-7"><ChampionSkins :champion="champion" @select-splash="splash = $event" /></div>
            <div class="min-w-0 lg:col-span-5"><ChampionLore :champion="champion" /></div>
            <div class="min-w-0 lg:col-span-7"><ChampionSpells :champion="champion" /></div>
            <div class="min-w-0 lg:col-span-5"><ChampionTips :champion="champion" /></div>
          </div>

          <ChampionTheory v-else-if="tab === 'theorycraft'" :champion="champion" />

          <p v-else class="text-center text-muted py-12">{{ $t('champions.soon') }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {useChampionStore} from "~/stores/ChampionStore";
import ChampionGrid from "./_components/ChampionGrid.vue";
import ChampionPicker from "./_components/ChampionPicker.vue";
import ChampionHeader from "./_components/ChampionHeader.vue";
import ChampionLore from "./_components/ChampionLore.vue";
import ChampionSkins from "./_components/ChampionSkins.vue";
import ChampionSpells from "./_components/ChampionSpells.vue";
import ChampionTheory from "./_components/ChampionTheory.vue";
import ChampionTips from "./_components/ChampionTips.vue";
import type {ChampionInterface} from "~/utils/interfaces/ChampionInterface";

const route = useRoute();
const championStore = useChampionStore();

const tabs = computed(() => [
  {label: t('champions.tabs.presentation'), value: 'presentation', icon: 'i-lucide-presentation'},
  {label: t('champions.tabs.theory'), value: 'theorycraft', icon: 'i-lucide-chart-line'},
  {label: t('champions.tabs.videos'), value: 'videos', icon: 'i-lucide-video'},
]);

const tab = ref('presentation');
const splash = ref('');
const loading = ref(false);
const champion = ref<ChampionInterface | null>(null);

const {locale, t} = useI18n();
const selectedKey = computed(() => Number(route.params.key) || 0);

watch([selectedKey, locale], async ([key]) => {
  splash.value = '';
  champion.value = null;

  if (!key) {
    return;
  }

  loading.value = true;
  champion.value = await championStore.fetchOne(key);
  loading.value = false;
}, {immediate: true});

useSeoMeta({title: () => champion.value ? `${champion.value.name} — AFKLOL` : `${t('champions.title')} — AFKLOL`});
</script>
