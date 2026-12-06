<template>
  <section class="max-w-sm mx-auto space-y-4">
    <h1 class="text-2xl font-bold text-center">
      {{ $t('auth.register.title') }}
    </h1>

    <UCard>
      <form class="space-y-3" @submit.prevent="register">
        <UFormField :label="$t('auth.username')" name="username" required>
          <UInput v-model="username" autocomplete="username" class="w-full" data-testid="register-username"/>
        </UFormField>

        <UFormField :label="$t('auth.email')" name="email" :hint="$t('auth.register.emailOptional')" :help="$t('auth.register.emailHelp')">
          <UInput v-model="email" type="email" autocomplete="email" class="w-full" data-testid="register-email"/>
        </UFormField>

        <UFormField :label="$t('auth.passwordMin', {min: PASSWORD_MIN_LENGTH})" name="password" required>
          <UInput
              v-model="password"
              type="password"
              autocomplete="new-password"
              class="w-full"
              data-testid="register-password"
          />
        </UFormField>

        <UFormField :label="$t('auth.passwordConfirm')" name="passwordBis" required>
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
          {{ $t('auth.register.submit') }}
        </UButton>

        <p class="text-center text-sm">
          {{ $t('auth.register.already') }} <NuxtLink to="/auth/sign" class="underline">{{ $t('auth.sign.submit') }}</NuxtLink>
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

const {t} = useI18n();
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
    error.value = t('auth.register.chooseUsername');
    return;
  }

  if (password.value.length < PASSWORD_MIN_LENGTH) {
    error.value = t('auth.register.passwordTooShort', {min: PASSWORD_MIN_LENGTH});
    return;
  }

  if (password.value !== passwordBis.value) {
    error.value = t('auth.register.mismatch');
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
    error.value = t('auth.register.failed');
    return;
  }

  userStore.clear();
  await userStore.loadMe();
  toast.add({ title: '', description: email.value.trim() ? t('auth.register.createdMail') : t('auth.register.created'), color: 'success' });
  navigateTo('/user/profile');
}
</script>
