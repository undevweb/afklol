<template>
  <section class="flex min-h-screen items-center justify-center">
    <UCard class="w-full max-w-md text-center space-y-4">
      <UProgress v-if="loading" />

      <h1 class="text-lg font-semibold">
        Connexion en cours…
      </h1>

      <p class="text-sm text-gray-500">
        Veuillez patienter pendant la vérification de votre compte.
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
const authStore = useAuthStore();
const userStore = useUserStore();

const toast = useToast();

const loading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  const code = route.query.code as string | undefined;
  const provider = route.params.provider as string | undefined;
  if (!code || !provider) {
    error.value = 'Paramètres de connexion invalides.';
    loading.value = false;
    return;
  }

  // Départ depuis le profil (« Lier ») : on rattache le compte au lieu d'ouvrir une autre session.
  if (takeIntent() === 'link') {
    const res = await authStore.linkProvider(provider, code);
    loading.value = false;

    if (res.success) {
      toast.add({title:'', description:'Compte lié !', color:"success"});
      navigateTo('/user/profile');
    } else {
      // Le toast du refus (compte déjà pris, déjà lié...) est affiché par useCustomApiFetch.
      error.value = 'Impossible de lier ce compte.';
    }

    return;
  }

  try {
    await authStore.exchangeCode(provider, code);
    await userStore.loadMe();
    toast.add({title:'', description:'Connexion réussie !', color:"success"});
    loading.value = false
    navigateTo('/');
  } catch (err) {
    toast.add({title:'Erreur', description:'Échec de la connexion.', color:"error"});
    error.value = 'Échec de la connexion. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
})
</script>
