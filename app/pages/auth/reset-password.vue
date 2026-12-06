<template>
  <section class="max-w-sm mx-auto space-y-4">
    <h1 class="text-2xl font-bold text-center">
      {{ $t('auth.reset.title') }}
    </h1>

    <UCard>
      <UAlert v-if="!token" color="error" variant="soft" :title="$t('auth.reset.noToken')"/>

      <div v-else-if="done" class="space-y-4 text-center">
        <UAlert color="success" variant="soft" :title="$t('auth.reset.done')" data-testid="reset-done"/>
        <UButton to="/auth/sign" variant="soft">{{ $t('auth.sign.submit') }}</UButton>
      </div>

      <form v-else class="space-y-3" @submit.prevent="submit">
        <UFormField :label="$t('auth.newPasswordMin', {min: PASSWORD_MIN_LENGTH})" name="password">
          <UInput v-model="password" type="password" autocomplete="new-password" class="w-full" data-testid="reset-password"/>
        </UFormField>

        <UFormField :label="$t('auth.passwordConfirm')" name="passwordBis">
          <UInput v-model="passwordBis" type="password" autocomplete="new-password" class="w-full" data-testid="reset-password-bis"/>
        </UFormField>

        <UAlert v-if="error" color="error" variant="soft" :title="error" data-testid="reset-error"/>

        <UButton type="submit" block :loading="loading" data-testid="reset-submit">
          {{ $t('auth.reset.submit') }}
        </UButton>
      </form>
    </UCard>
  </section>
</template>

<script setup lang="ts">
import {useAuthStore} from "~/stores/AuthStore";

const PASSWORD_MIN_LENGTH = 8;

const route = useRoute();
const {t} = useI18n();
const authStore = useAuthStore();

// Le lien de l'e-mail est <front>/auth/reset-password?token=…
const token = route.query.token as string | undefined;

const password = ref('');
const passwordBis = ref('');
const loading = ref(false);
const done = ref(false);
const error = ref<string | null>(null);

async function submit() {
  error.value = null;

  if (password.value.length < PASSWORD_MIN_LENGTH) {
    error.value = t('auth.register.passwordTooShort', {min: PASSWORD_MIN_LENGTH});
    return;
  }

  if (password.value !== passwordBis.value) {
    error.value = t('auth.register.mismatch');
    return;
  }

  loading.value = true;
  const res = await authStore.resetPassword(token!, password.value);
  loading.value = false;

  if (res.success && res.data?.success) {
    done.value = true;
  } else {
    error.value = t('auth.reset.expired');
  }
}
</script>
