<template>
  <section class="max-w-sm mx-auto space-y-4">
    <h1 class="text-2xl font-bold text-center">
      Mot de passe oublié
    </h1>

    <UCard>
      <UAlert
          v-if="sent"
          color="success"
          variant="soft"
          title="Si un compte existe pour cette adresse, un e-mail vient de partir."
          description="Ouvrez le lien qu'il contient pour choisir un nouveau mot de passe."
          data-testid="forgot-sent"
      />

      <form v-else class="space-y-3" @submit.prevent="submit">
        <UFormField label="E-mail du compte" name="email">
          <UInput v-model="email" type="email" autocomplete="email" class="w-full" data-testid="forgot-email"/>
        </UFormField>

        <UButton type="submit" block :loading="loading" :disabled="!email" data-testid="forgot-submit">
          Envoyer le lien
        </UButton>
      </form>

      <p class="mt-4 text-center text-sm">
        <NuxtLink to="/auth/sign" class="underline">Retour à la connexion</NuxtLink>
      </p>
    </UCard>
  </section>
</template>

<script setup lang="ts">
import {useAuthStore} from "~/stores/AuthStore";

const authStore = useAuthStore();

const email = ref('');
const loading = ref(false);
const sent = ref(false);

async function submit() {
  loading.value = true;
  const res = await authStore.forgotPassword(email.value.trim());
  loading.value = false;

  // L'API répond `success` que le compte existe ou non ; seule une adresse invalide (400) est refusée.
  sent.value = res.success;
}
</script>
