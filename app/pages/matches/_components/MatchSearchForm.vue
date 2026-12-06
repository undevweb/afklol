<template>
  <div>
  <form class="flex flex-col sm:flex-row gap-2" @submit.prevent="submit">
    <UInput
        v-model="riotId"
        :placeholder="$t('match.search.placeholder')"
        icon="i-lucide-search"
        size="lg"
        class="flex-1"
        :ui="{ root: 'w-full' }"
        autocomplete="off"
    />
    <USelect v-model="platform" :items="platformItems" value-key="value" label-key="label" size="lg" class="sm:w-60"/>
    <UButton type="submit" :label="$t('match.search.submit')" icon="i-lucide-search" size="lg" :disabled="!valid" :loading="loading"/>
  </form>
  <p v-if="riotId && !valid" class="text-xs text-warning mt-1">
    {{ $t('match.search.invalid') }}
  </p>
  </div>
</template>

<script setup lang="ts">
import {PLATFORMS} from "~/utils/consts/platforms";

const {t} = useI18n();
const platformItems = computed(() => PLATFORMS.map((p) => ({value: p.value, label: t(`match.regions.${p.value}`)})));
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
