<template>
  <LegalDocumentView :doc="doc" current="notice" testid="legal-page">
    <template #notice>
      <!-- Pour l'équipe : l'éditeur doit être identifié avant la mise en ligne. Jamais montré en production. -->
      <UAlert v-if="showIncomplete" color="warning" variant="soft" icon="i-lucide-triangle-alert" :title="$t('legal.incomplete')" />
    </template>
  </LegalDocumentView>
</template>

<script setup lang="ts">
import {isPublisherComplete, noticeDocument, publisherFromConfig} from "~/utils/legal/notice";

const {locale} = useI18n();
const config = useRuntimeConfig();

const publisher = computed(() => publisherFromConfig(config.public));
const doc = computed(() => noticeDocument(locale.value, publisher.value));
const showIncomplete = computed(() => !isPublisherComplete(publisher.value) && config.public.environment !== 'production');

useHead({title: () => `${doc.value.title} — AFKLOL`});
</script>
