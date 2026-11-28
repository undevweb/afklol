<template>
  <section class="max-w-sm mx-auto space-y-4">
    <h1 class="text-2xl font-bold text-center">
      Créer un compte
    </h1>

    <UCard>
      <form class="space-y-3" @submit.prevent="register">
        <UFormField label="Identifiant" name="username" required>
          <UInput v-model="username" autocomplete="username" class="w-full" data-testid="register-username"/>
        </UFormField>

        <UFormField label="E-mail" name="email" hint="facultatif" help="Sans e-mail, pas de récupération de mot de passe.">
          <UInput v-model="email" type="email" autocomplete="email" class="w-full" data-testid="register-email"/>
        </UFormField>

        <UFormField :label="`Mot de passe (${PASSWORD_MIN_LENGTH} caractères minimum)`" name="password" required>
          <UInput
              v-model="password"
              type="password"
              autocomplete="new-password"
              class="w-full"
              data-testid="register-password"
          />
        </UFormField>

        <UFormField label="Confirmer le mot de passe" name="passwordBis" required>
          <UInput
              v-model="passwordBis"
              type="password"
              autocomplete="new-password"
              class="w-full"
              data-testid="register-password-bis"
          />
        </UFormField>

        <UAlert v-if="error" color="error" variant="soft" :title="error" data-testid="register-error"/>

        <UButton type="submit" block :loading="loading" data-testid="register-submit">
          Créer mon compte
        </UButton>

        <p class="text-center text-sm">
          Déjà un compte ? <NuxtLink to="/auth/sign" class="underline">Se connecter</NuxtLink>
        </p>
      </form>
    </UCard>
  </section>
</template>

<script setup lang="ts">
import {useAuthStore} from "~/stores/AuthStore";
import {useUserStore} from "~/stores/UserStore";

/** Même minimum que la commande d'administration (`pnpm run admin`) ; l'API n'en impose que 3. */
const PASSWORD_MIN_LENGTH = 8;

const authStore = useAuthStore();
const userStore = useUserStore();
const toast = useToast();

const username = ref('');
const email = ref('');
const password = ref('');
const passwordBis = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

async function register() {
  error.value = null;

  if (!username.value.trim()) {
    error.value = 'Choisissez un identifiant.';
    return;
  }

  if (password.value.length < PASSWORD_MIN_LENGTH) {
    error.value = `Le mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères.`;
    return;
  }

  if (password.value !== passwordBis.value) {
    error.value = 'Les deux mots de passe ne correspondent pas.';
    return;
  }

  loading.value = true;
  const res = await authStore.registerLocal({
    username: username.value.trim(),
    password: password.value,
    ...(email.value.trim() ? { email: email.value.trim() } : {}),
  });
  loading.value = false;

  if (!res.success) {
    // 400 : identifiant ou e-mail invalide, ou déjà pris (l'API ne détaille pas lequel).
    error.value = 'Création impossible : vérifiez les champs, l’identifiant ou l’e-mail est peut-être déjà pris.';
    return;
  }

  userStore.clear();
  await userStore.loadMe();
  toast.add({ title: '', description: email.value.trim() ? 'Compte créé. Un e-mail de confirmation vous a été envoyé.' : 'Compte créé.', color: 'success' });
  navigateTo('/user/profile');
}
</script>
