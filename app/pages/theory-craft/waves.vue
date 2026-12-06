<template>
  <section class="max-w-2xl mx-auto p-4 space-y-4">
    <div>
      <h1 class="af-heading text-3xl">Vagues de sbires</h1>
      <div class="af-ornament -ml-1"/>
    </div>

    <UCard>
      <div v-for="(xp, index) in xpByLevel" :key="index" class="flex items-center gap-3 py-1">
        <span class="w-16 shrink-0 text-sm">Niv. {{ index + 1 }}</span>
        <UProgress :model-value="Math.min(creepXp / xp, 1) * 100" size="md" />
      </div>
    </UCard>
  </section>
</template>

<script setup lang="ts">
// Ébauche : l'expérience nécessaire par niveau, et ce que rapporte un sbire de mêlée (valeurs provisoires).
const xpByLevel = [100, 200, 300, 450, 600];
const creepXp = 8;

useSeoMeta({title: 'Théorycraft — AFKLOL'});
</script>
