<template>
  <UCard v-if="spell">
    <div class="flex gap-4">
      <div class="flex flex-col gap-2">
        <UButton
            v-for="item in champion.spells"
            :key="item.slot"
            :variant="item.slot === selected ? 'solid' : 'ghost'"
            color="neutral"
            class="p-1"
            :aria-label="item.name"
            @click="selected = item.slot"
        >
          <img :src="item.image" :alt="item.name" class="size-10 rounded">
        </UButton>
      </div>

      <div class="flex-1 min-w-0 space-y-3">
        <!-- `:key` : changer de sort recharge la vidéo. -->
        <video
            v-if="spell.animation"
            :key="spell.slot"
            :src="spell.animation"
            class="w-full rounded-lg bg-black"
            autoplay
            loop
            muted
            playsinline
            controls
        />
        <h3 class="text-lg font-semibold">{{ spell.slot === 'passive' ? 'Passif — ' : `${spell.slot} — ` }}{{ spell.name }}</h3>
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

const plainText = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
</script>
