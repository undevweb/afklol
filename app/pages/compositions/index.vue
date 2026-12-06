<template>
  <div class="mx-auto max-w-6xl space-y-4 p-4">
    <div>
      <h1 class="af-heading text-2xl md:text-3xl">{{ t('compositions.title') }}</h1>
      <div class="af-ornament -ml-1" />
      <p class="mt-1 max-w-3xl text-sm text-muted">{{ t('compositions.subtitle') }}</p>
    </div>

    <!-- Filtre par région ou peuple : l'adresse garde le choix (`?theme=noxus`), donc un lien se partage. -->
    <div v-if="themes.length > 1" class="flex flex-wrap gap-2" role="group" :aria-label="t('compositions.filter')">
      <UButton
          :label="t('compositions.all')"
          size="sm"
          :color="theme ? 'neutral' : 'primary'"
          :variant="theme ? 'outline' : 'solid'"
          @click="select('')"
      />
      <UButton
          v-for="item in themes"
          :key="item.theme"
          :label="t(`compositions.themes.${item.theme}`)"
          size="sm"
          :color="theme === item.theme ? 'primary' : 'neutral'"
          :variant="theme === item.theme ? 'solid' : 'outline'"
          @click="select(item.theme)"
      />
    </div>

    <div v-if="loading" class="py-12 text-center text-muted">
      <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin" />
    </div>

    <UAlert
        v-else-if="!compositionStore.list.length"
        color="warning"
        variant="soft"
        :title="t('compositions.emptyTitle')"
        :description="t('compositions.emptyText')"
    />

    <div v-else class="grid gap-4 lg:grid-cols-2">
      <CompositionCard v-for="composition in shown" :key="composition.slug" :composition="composition" />
    </div>

    <p class="text-center text-xs text-muted">{{ t('compositions.note') }}</p>
  </div>
</template>

<script setup lang="ts">
import {useCompositionStore} from "~/stores/CompositionStore";
import {compositionThemes, filterCompositions} from "~/utils/functions/compositions";
import CompositionCard from "./_components/CompositionCard.vue";

const {t} = useI18n();
const route = useRoute();
const compositionStore = useCompositionStore();

const loading = ref(true);
const theme = computed(() => String(route.query.theme ?? ''));
const themes = computed(() => compositionThemes(compositionStore.list));
const shown = computed(() => filterCompositions(compositionStore.list, theme.value));

function select(value: string) {
  navigateTo({path: '/compositions', query: value ? {theme: value} : {}}, {replace: true});
}

await compositionStore.fetchList();
loading.value = false;

useSeoMeta({
  title: () => `${t('compositions.title')} — AFKLOL`,
  description: () => t('compositions.subtitle'),
});
</script>
