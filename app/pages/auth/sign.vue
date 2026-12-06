<template>
  <section class="max-w-sm mx-auto space-y-4">
    <h1 class="text-2xl font-bold text-center">
      {{ $t('auth.sign.title') }}
    </h1>

    <UCard>
      <!-- Le mot de passe est toujours proposé : c'est la voie de secours et de test, les fournisseurs sont un plus. -->
      <form class="space-y-3" @submit.prevent="login">
        <UFormField :label="$t('auth.username')" name="username">
          <UInput
              v-model="username"
              autocomplete="username"
              class="w-full"
              data-testid="login-username"
          />
        </UFormField>

        <UFormField :label="$t('auth.password')" name="password">
          <UInput
              v-model="password"
              type="password"
              autocomplete="current-password"
              class="w-full"
              data-testid="login-password"
          />
        </UFormField>

        <UAlert v-if="error" color="error" variant="soft" :title="error" data-testid="login-error"/>

        <UButton
            type="submit"
            block
            :loading="loading"
            :disabled="!username || !password"
            data-testid="login-submit"
        >
          {{ $t('auth.sign.submit') }}
        </UButton>

        <div class="flex justify-between text-sm">
          <NuxtLink to="/auth/forgot-password" class="underline">{{ $t('auth.sign.forgot') }}</NuxtLink>
          <NuxtLink to="/auth/register" class="underline">{{ $t('auth.sign.create') }}</NuxtLink>
        </div>
      </form>

      <template v-if="providers.length > 0">
        <USeparator :label="$t('auth.sign.or')" class="my-4"/>

        <div class="space-y-3">
          <UButton
              v-for="provider in providers"
              :key="provider.id"
              block
              variant="soft"
              :icon="provider.icon"
              @click="signIn(provider.id)"
          >
            {{ $t('auth.sign.continueWith', {provider: provider.label}) }}
          </UButton>
        </div>
      </template>
    </UCard>
  </section>
</template>

<script setup lang="ts">
import {useAuthService} from "~/utils/services/AuthService";
import {useAuthStore} from "~/stores/AuthStore";
import {useUserStore} from "~/stores/UserStore";

const {t} = useI18n();
const { signIn, providers } = useAuthService()
const authStore = useAuthStore();
const userStore = useUserStore();

const username = ref('');
const password = ref('');
const loading = ref(false);
const error = ref<string | null>(null);

async function login() {
  error.value = null;
  loading.value = true;
  const res = await authStore.authLocal({ username: username.value, password: password.value });
  loading.value = false;

  if (!res.success) {
    // 401 : mauvais identifiant ou mot de passe (l'API ne dit pas lequel).
    error.value = res.status === 401 ? t('auth.sign.badCredentials') : t('auth.sign.failed');
    return;
  }

  userStore.clear();
  await userStore.loadMe();
  navigateTo('/');
}
</script>
