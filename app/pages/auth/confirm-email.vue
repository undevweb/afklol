<template>
  <section class="max-w-sm mx-auto space-y-4">
    <UCard class="text-center space-y-4">
      <UProgress v-if="loading"/>

      <h1 class="text-lg font-semibold">
        {{ $t('auth.confirm.title') }}
      </h1>

      <UAlert v-if="error" color="error" variant="soft" :title="error" data-testid="confirm-error"/>
      <UAlert v-if="confirmed" color="success" variant="soft" :title="$t('auth.confirm.done')" data-testid="confirm-done"/>

      <UButton v-if="!loading" to="/user/profile" variant="soft">{{ $t('auth.confirm.profile') }}</UButton>
    </UCard>
  </section>
</template>

<script setup lang="ts">
import {useAuthStore} from '~/stores/AuthStore'
import {useUserStore} from '~/stores/UserStore'

const route = useRoute();
const {t} = useI18n();
const authStore = useAuthStore();
const userStore = useUserStore();

const loading = ref(true);
const confirmed = ref(false);
const error = ref<string | null>(null);

// Le lien de l'e-mail est <front>/auth/confirm-email?token=…
onMounted(async () => {
  const token = route.query.token as string | undefined;

  if (!token) {
    error.value = t('auth.reset.noToken');
    loading.value = false;
    return;
  }

  const res = await authStore.confirmEmail(token);

  if (res.success && res.data?.success) {
    confirmed.value = true;
    // Si la personne est connectée, son profil affiche déjà « confirmée ».
    if (userStore.isLogged) {
      await userStore.fetchProfile();
    }
  } else {
    error.value = t('auth.confirm.expired');
  }

  loading.value = false;
});
</script>
