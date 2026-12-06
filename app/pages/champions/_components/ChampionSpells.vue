<template>
  <UCard v-if="spell" :ui="{ root: 'h-full', body: 'h-full p-3 sm:p-3 flex gap-3 min-h-0' }">
    <!-- Les cinq sorts en colonne à gauche (en ligne sous `sm`, sur deux colonnes si la place manque). -->
    <div class="flex max-h-full shrink-0 flex-col flex-wrap content-start gap-1 max-sm:flex-row">
      <UButton
          v-for="item in champion.spells"
          :key="item.slot"
          :variant="item.slot === selected ? 'solid' : 'ghost'"
          color="neutral"
          class="p-0.5 rounded-sm"
          :aria-label="item.name"
          @click="selected = item.slot"
      >
        <img :src="item.image" :alt="item.name" class="size-7 rounded-sm">
      </UButton>
    </div>

    <div class="flex min-h-0 min-w-0 flex-1 gap-3 max-sm:flex-col">
      <!-- `:key` : changer de sort recharge la vidéo. -->
      <video
          v-if="spell.animation"
          :key="spell.slot"
          :src="spell.animation"
          class="h-full max-h-full w-auto max-w-[45%] shrink-0 rounded-sm ring-1 ring-primary/30 bg-black object-contain self-start max-sm:max-w-full max-sm:h-auto max-sm:max-h-44"
          autoplay
          loop
          muted
          playsinline
      />
      <div class="min-w-0 overflow-y-auto">
        <h3 class="font-semibold text-primary">{{ spell.slot === 'passive' ? 'Passif — ' : `${spell.slot} — ` }}{{ spell.name }}</h3>
        <!-- Le texte vient de Riot, en HTML restreint (balises de mise en forme) : on le montre sans balises. -->
        <p class="text-sm text-muted">{{ plainText(spell.description) }}</p>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type {ChampionInterface, SpellSlot} from "~/utils/interfaces/ChampionInterface";

const props = defineProps<{ champion: ChampionInterface }>();

const selected = ref<SpellSlot>('passive');
const spell = computed(() => props.champion.spells.find((item) => item.slot === selected.value));

const plainText = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
</script>
