<template>
  <LegalDocumentView :doc="doc" :updated="updated" current="terms" testid="terms-page" />
</template>

<script setup lang="ts">
import {formatLegalDate} from "~/utils/legal/legalDocument";
import {TERMS_UPDATED_AT, termsDocument} from "~/utils/legal/terms";

const {locale} = useI18n();
const doc = computed(() => termsDocument(locale.value));
const updated = computed(() => formatLegalDate(TERMS_UPDATED_AT, locale.value));

useHead({title: () => `${doc.value.title} — AFKLOL`});
</script>
