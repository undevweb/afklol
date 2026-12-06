<template>
  <article class="af-rise hex-panel flex flex-col gap-4 p-4">
    <header>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="af-heading text-lg">{{ composition.name }}</h2>
        <UBadge :label="t(`compositions.themes.${composition.theme}`)" color="secondary" variant="subtle" size="sm" />
      </div>
      <div class="af-ornament -ml-1" />
    </header>

    <!-- Les cinq champions, un par poste, chacun menant à sa fiche. -->
    <ul class="grid grid-cols-5 gap-2">
      <li v-for="member in composition.members" :key="member.role" class="min-w-0">
        <NuxtLink
            :to="`/champions/${member.key}`"
            class="group flex flex-col items-center gap-1 rounded-sm border border-primary/20 bg-default/60 px-1 py-2 text-center transition hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[0_0_14px_var(--af-glow)]"
            :aria-label="`${member.name} — ${t(`compositions.roles.${member.role}`)}`"
        >
          <UAvatar :src="member.avatar" :alt="member.name" size="xl" class="transition group-hover:af-ring" />
          <span class="w-full truncate text-xs font-medium">{{ member.name }}</span>
          <span class="w-full truncate text-[0.6rem] uppercase tracking-tight text-primary sm:text-[0.65rem] sm:tracking-wider">
            {{ t(`compositions.roles.${member.role}`) }}
          </span>
        </NuxtLink>
      </li>
    </ul>

    <section>
      <h3 class="mb-1 text-xs uppercase tracking-widest text-muted">{{ t('compositions.plan') }}</h3>
      <p class="text-sm leading-relaxed">{{ composition.plan }}</p>
    </section>

    <div class="grid gap-3 sm:grid-cols-2">
      <section v-if="composition.strengths.length">
        <h3 class="mb-1 flex items-center gap-1 text-xs uppercase tracking-widest text-success">
          <UIcon name="i-lucide-shield-check" class="size-4" />{{ t('compositions.strengths') }}
        </h3>
        <ul class="space-y-1 text-sm">
          <li v-for="point in composition.strengths" :key="point" class="flex gap-2">
            <UIcon name="i-lucide-plus" class="mt-0.5 size-4 shrink-0 text-success" /><span>{{ point }}</span>
          </li>
        </ul>
      </section>

      <section v-if="composition.weaknesses.length">
        <h3 class="mb-1 flex items-center gap-1 text-xs uppercase tracking-widest text-warning">
          <UIcon name="i-lucide-shield-alert" class="size-4" />{{ t('compositions.weaknesses') }}
        </h3>
        <ul class="space-y-1 text-sm">
          <li v-for="point in composition.weaknesses" :key="point" class="flex gap-2">
            <UIcon name="i-lucide-minus" class="mt-0.5 size-4 shrink-0 text-warning" /><span>{{ point }}</span>
          </li>
        </ul>
      </section>
    </div>
  </article>
</template>

<script setup lang="ts">
import type {CompositionInterface} from "~/utils/interfaces/CompositionInterface";

defineProps<{ composition: CompositionInterface }>();

const {t} = useI18n();
</script>
