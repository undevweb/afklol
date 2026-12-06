<template>
  <UCard>
    <div class="flex flex-col items-center gap-3 py-8 text-center">
      <UIcon name="i-lucide-flask-conical" class="size-10 text-primary"/>
      <h2 class="font-display text-lg text-highlighted">{{ t('theory.more.title') }}</h2>
      <p class="max-w-md text-sm text-muted">{{ t('theory.more.text') }}</p>
      <UButton to="/theory-craft/waves" variant="subtle" icon="i-lucide-arrow-left">{{ t('theory.more.back') }}</UButton>
    </div>
  </UCard>
</template>

<script setup lang="ts">
const {t} = useI18n();
</script>
