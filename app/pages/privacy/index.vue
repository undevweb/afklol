<template>
  <LegalDocumentView :doc="doc" :updated="updated" current="privacy" testid="privacy-page" />
</template>

<script setup lang="ts">
import {formatLegalDate} from "~/utils/legal/legalDocument";
import {PRIVACY_UPDATED_AT, privacyDocument} from "~/utils/legal/privacy";

const {locale} = useI18n();
const doc = computed(() => privacyDocument(locale.value));
const updated = computed(() => formatLegalDate(PRIVACY_UPDATED_AT, locale.value));

useHead({title: () => `${doc.value.title} — AFKLOL`});
</script>
