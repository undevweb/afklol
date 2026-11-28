<template>
  <section class="max-w-6xl mx-auto p-4 space-y-4">
    <h1 class="text-3xl font-bold">Créateurs</h1>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <CreatorCard v-for="creator in creators" :key="creator.name" :creator="creator" />
    </div>
  </section>
</template>

<script setup lang="ts">
import CreatorCard from "./_components/CreatorCard.vue";
import type {CreatorInterface} from "./_components/CreatorCard.vue";

// Contenu provisoire : les vrais créateurs et leurs liens sont à renseigner.
const creators: CreatorInterface[] = [
  {
    name: 'Kurujai',
    description: 'Très gentil',
    social: {twitter: '@kuru', facebook: '@kuru', youtube: '@kuru', discord: '@kuru', website: 'http://kuru'},
  },
  {
    name: 'Lymke',
    description: 'Très marrant',
    social: {twitter: '@lymke', facebook: '@lymke', youtube: '@lymke', discord: '@lymke', website: 'http://lymke'},
  },
];

useSeoMeta({title: 'Créateurs — AFKLOL'});
</script>
