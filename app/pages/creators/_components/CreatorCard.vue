<template>
  <UCard class="transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_18px_var(--af-glow)]">
    <h2 class="text-lg font-bold uppercase tracking-wider text-primary">{{ creator.name }}</h2>
    <p class="text-sm text-muted">{{ creator.description }}</p>

    <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <li v-for="link in links" :key="link.icon" class="inline-flex items-center gap-1">
        <UIcon :name="link.icon" /> {{ link.value }}
      </li>
    </ul>
  </UCard>
</template>

<script setup lang="ts">
export interface CreatorInterface {
  name: string;
  description: string;
  social: { twitter?: string; facebook?: string; youtube?: string; discord?: string; website?: string };
}

const props = defineProps<{ creator: CreatorInterface }>();

const ICONS: Record<keyof CreatorInterface['social'], string> = {
  twitter: 'i-simple-icons-x',
  facebook: 'i-simple-icons-facebook',
  youtube: 'i-simple-icons-youtube',
  discord: 'i-simple-icons-discord',
  website: 'i-lucide-globe',
};

const links = computed(() =>
    (Object.keys(ICONS) as (keyof typeof ICONS)[])
        .filter((network) => props.creator.social[network])
        .map((network) => ({icon: ICONS[network], value: props.creator.social[network]})),
);
</script>
