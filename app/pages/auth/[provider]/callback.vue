<template>
  <section class="flex min-h-screen items-center justify-center">
    <UCard class="w-full max-w-md text-center space-y-4">
      <UProgress v-if="loading" />

      <h1 class="text-lg font-semibold">
        {{ $t('auth.callback.progress') }}
      </h1>

      <p class="text-sm text-gray-500">
        {{ $t('auth.callback.wait') }}
      </p>

      <UAlert
          v-if="error"
          color="error"
          variant="soft"
          :title="error"
      />
    </UCard>
  </section>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/AuthStore'
import {useAuthService} from '~/utils/services/AuthService'
import {useUserStore} from "~/stores/UserStore";

const {takeIntent} = useAuthService();
const route = useRoute();
const {t} = useI18n()
const authStore = useAuthStore();
const userStore = useUserStore();

const toast = useToast();

const loading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  const code = route.query.code as string | undefined;
  const provider = route.params.provider as string | undefined;
  if (!code || !provider) {
    error.value = t('auth.callback.invalid');
    loading.value = false;
    return;
  }

  // Départ depuis le profil (« Lier ») : on rattache le compte au lieu d'ouvrir une autre session.
  if (takeIntent() === 'link') {
    const res = await authStore.linkProvider(provider, code);
    loading.value = false;

    if (res.success) {
      toast.add({title:'', description:t('auth.callback.linked'), color:"success"});
      navigateTo('/user/profile');
    } else {
      // Le toast du refus (compte déjà pris, déjà lié...) est affiché par useCustomApiFetch.
      error.value = t('auth.callback.linkFailed');
    }

    return;
  }

  try {
    await authStore.exchangeCode(provider, code);
    await userStore.loadMe();
    toast.add({title:'', description:t('auth.callback.success'), color:"success"});
    loading.value = false
    navigateTo('/');
  } catch (err) {
    toast.add({title:t('common.error'), description:t('auth.callback.failedToast'), color:"error"});
    error.value = t('auth.callback.failed');
  } finally {
    loading.value = false;
  }
})
</script>
