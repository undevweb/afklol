<template>
  <article class="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 sm:p-6" :data-testid="testid">
    <header class="flex flex-col gap-2">
      <UButton to="/" icon="i-lucide-arrow-left" size="sm" color="neutral" variant="ghost" class="self-start">
        {{ $t('legal.back') }}
      </UButton>

      <h1 class="text-3xl font-black text-primary sm:text-4xl">{{ doc.title }}</h1>
      <p v-if="updated" class="text-sm opacity-70">{{ doc.updatedLabel }} {{ updated }}</p>

      <p v-for="(text, index) in doc.intro" :key="index" class="leading-relaxed">{{ text }}</p>

      <slot name="notice" />
    </header>

    <!-- Sommaire : chaque section a une ancre, pour retrouver et partager un passage précis. -->
    <nav :aria-label="$t('legal.contents')" class="rounded-2xl border border-primary/20 p-4">
      <h2 class="mb-2 text-sm font-bold uppercase tracking-widest opacity-70">{{ $t('legal.contents') }}</h2>
      <ol class="grid gap-1 text-sm sm:grid-cols-2">
        <li v-for="(section, index) in doc.sections" :key="section.id">
          <a :href="`#${section.id}`" class="underline-offset-2 hover:underline">{{ index + 1 }}. {{ section.title }}</a>
        </li>
      </ol>
    </nav>

    <section
        v-for="(section, index) in doc.sections"
        :id="section.id"
        :key="section.id"
        class="scroll-mt-20 rounded-2xl border border-primary/10 p-4 sm:p-5"
    >
      <h2 class="mb-3 text-xl font-bold">{{ index + 1 }}. {{ section.title }}</h2>
      <p v-for="(text, i) in section.paragraphs" :key="i" class="mb-3 leading-relaxed last:mb-0">{{ text }}</p>
      <ul v-if="section.items?.length" class="ml-5 list-disc space-y-2 leading-relaxed">
        <li v-for="(item, i) in section.items" :key="i">{{ item }}</li>
      </ul>
    </section>

    <p v-if="contactEmail" class="text-sm opacity-70">
      {{ $t('legal.contact') }}
      <a :href="`mailto:${contactEmail}`" class="font-semibold underline">{{ contactEmail }}</a>
    </p>

    <LegalLinks :current="current" />
  </article>
</template>

<script setup lang="ts">
import type {LegalDocument} from "~/utils/legal/legalDocument";

/** Affiche un texte juridique : titre, date, sommaire à ancres, sections, contact, liens vers les autres textes. */
defineProps<{
  doc: LegalDocument;
  /** La date de mise à jour déjà écrite dans la langue du visiteur ; absente (mentions légales), rien n'est affiché. */
  updated?: string;
  testid: string;
  /** Le texte affiché, pour ne pas le proposer dans les liens du bas. */
  current: 'privacy' | 'terms' | 'notice';
}>();

const contactEmail = useRuntimeConfig().public.legalContactEmail as string;
</script>
