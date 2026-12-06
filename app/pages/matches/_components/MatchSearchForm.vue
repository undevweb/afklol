<template>
  <div>
  <form class="flex flex-col sm:flex-row gap-2" @submit.prevent="submit">
    <UInput
        v-model="riotId"
        placeholder="Nom de jeu#TAG (ex. Faker#KR1)"
        icon="i-lucide-search"
        size="lg"
        class="flex-1"
        :ui="{ root: 'w-full' }"
        autocomplete="off"
    />
    <USelect v-model="platform" :items="PLATFORMS" value-key="value" label-key="label" size="lg" class="sm:w-60"/>
    <UButton type="submit" label="Rechercher" icon="i-lucide-search" size="lg" :disabled="!valid" :loading="loading"/>
  </form>
  <p v-if="riotId && !valid" class="text-xs text-warning mt-1">
    Le Riot ID s'écrit « Nom#TAG » : nom de 3 à 16 caractères, tag de 2 à 5.
  </p>
  </div>
</template>

<script setup lang="ts">
import {PLATFORMS} from "~/utils/consts/platforms";

const props = defineProps<{ initialRiotId: string; initialPlatform: string; loading: boolean }>();
const emit = defineEmits<{ search: [riotId: string, platform: string] }>();

const riotId = ref(props.initialRiotId);
const platform = ref(props.initialPlatform);

watch(() => props.initialRiotId, (value) => riotId.value = value);
watch(() => props.initialPlatform, (value) => platform.value = value);

const valid = computed(() => /^.{3,16}#[^#]{2,5}$/.test(riotId.value.trim()));

function submit() {
  if (valid.value) {
    emit('search', riotId.value.trim(), platform.value);
  }
}
</script>
