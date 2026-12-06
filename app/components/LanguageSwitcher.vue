<template>
  <UDropdownMenu :items="items" :content="{align: 'end'}">
    <UButton
        color="neutral"
        variant="ghost"
        :aria-label="$t('language.choose')"
        :icon="current.icon"
        trailing-icon="i-lucide-chevron-down"
        data-testid="language-switcher"
    />
  </UDropdownMenu>
</template>

<script setup lang="ts">
// Le drapeau de la langue courante ouvre la liste des langues du site (contenu de jeu : fr, en, es, it, de).
const {locale, locales, setLocale} = useI18n();

const FLAGS: Record<string, string> = {
  fr: 'i-circle-flags-fr',
  en: 'i-circle-flags-gb',
  es: 'i-circle-flags-es',
  it: 'i-circle-flags-it',
  de: 'i-circle-flags-de',
};

const entries = computed(() =>
    locales.value.map((item) => ({code: item.code, label: item.name ?? item.code, icon: FLAGS[item.code]})));

const current = computed(() => entries.value.find((entry) => entry.code === locale.value) ?? entries.value[0]!);

const items = computed(() =>
    entries.value.map((entry) => ({
      label: entry.label,
      icon: entry.icon,
      type: 'checkbox' as const,
      checked: entry.code === locale.value,
      onSelect: () => setLocale(entry.code as 'fr'),
    })));
</script>
