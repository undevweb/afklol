<template>
  <section class="max-w-4xl mx-auto p-6 space-y-8">
    <!-- Header -->
    <UCard>
      <div class="flex flex-col sm:flex-row items-center gap-6">
        <!-- Avatar -->
        <UAvatar
            :src="user?.avatar"
            :alt="user?.displayName || user?.username"
            size="3xl"
        />

        <!-- Identity -->
        <div class="flex-1 text-center sm:text-left space-y-1">
          <h1 class="text-2xl font-semibold">
            {{ user?.displayName || user?.username }}
            <span
                v-if="user?.discriminator"
                class="text-gray-400 text-base"
            >
              #{{ user.discriminator }}
            </span>
          </h1>

          <p class="text-gray-500">
            @{{ user?.username }}
          </p>

          <div class="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
            <UBadge
                v-for="role in user?.roles"
                :key="role"
                color="primary"
                variant="soft"
            >
              {{ role }}
            </UBadge>
          </div>
        </div>
      </div>
    </UCard>

    <!-- Informations -->
    <UCard>
      <template #header>
        <h2 class="text-lg font-semibold">{{ $t('profile.info') }}</h2>
      </template>

      <div class="space-y-4 text-sm">
        <form class="space-y-3" @submit.prevent="saveEmail">
          <UFormField :label="$t('auth.email')" name="email">
            <div class="flex flex-col sm:flex-row gap-2">
              <UInput
                  v-model="emailInput"
                  type="email"
                  autocomplete="email"
                  :placeholder="$t('profile.emailPlaceholder')"
                  class="flex-1"
                  data-testid="profile-email"
              />
              <UButton
                  type="submit"
                  :loading="emailSaving"
                  :disabled="!emailChanged"
                  data-testid="profile-email-save"
              >
                {{ $t('profile.save') }}
              </UButton>
            </div>
          </UFormField>

          <!-- Changer d'adresse engage la connexion par mot de passe : on redemande le mot de passe actuel. -->
          <UFormField v-if="emailChanged && userStore.hasPassword" :label="$t('profile.currentPassword')" name="currentPassword">
            <UInput
                v-model="currentPassword"
                type="password"
                autocomplete="current-password"
                class="w-full sm:w-72"
                data-testid="profile-email-password"
            />
          </UFormField>

          <div v-if="user?.email" class="flex flex-wrap items-center gap-2" data-testid="profile-email-state">
            <UBadge :color="user.emailVerified ? 'success' : 'warning'" variant="soft">
              {{ user.emailVerified ? $t('profile.emailConfirmed') : $t('profile.emailUnconfirmed') }}
            </UBadge>
            <UButton
                v-if="!user.emailVerified"
                size="xs"
                variant="link"
                :loading="resending"
                data-testid="profile-email-resend"
                @click="resend"
            >
              {{ $t('profile.resend') }}
            </UButton>
          </div>
        </form>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <p class="text-gray-500">Slug</p>
            <p class="font-medium">{{ user?.slug ?? '—' }}</p>
          </div>

          <div>
            <p class="text-gray-500">{{ $t('profile.id') }}</p>
            <p class="font-medium">{{ user?.id }}</p>
          </div>
        </div>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h2 class="text-lg font-semibold">{{ $t('profile.logins') }}</h2>
      </template>

      <div class="space-y-3 text-sm">
        <!-- Le mot de passe est la connexion de base : il n'a pas de bouton « Lier » ici (voir le message ci-dessous). -->
        <div class="flex items-center justify-between gap-3" data-testid="profile-login-local">
          <div>
            <p class="font-medium">{{ $t('profile.passwordTitle') }}</p>
            <p class="text-gray-500">{{ userStore.hasPassword ? $t('profile.passwordSet') : $t('profile.passwordNone') }}</p>
          </div>
          <UBadge :color="userStore.hasPassword ? 'success' : 'neutral'" variant="soft">
            {{ userStore.hasPassword ? $t('profile.active') : $t('profile.absent') }}
          </UBadge>
        </div>

        <div
            v-for="sn of socialNetworks"
            :key="sn.provider"
            class="flex items-center justify-between gap-3"
            :data-testid="`profile-login-${sn.provider}`"
        >
          <div class="flex items-center gap-2">
            <UIcon :name="sn.icon.active && sn.active ? sn.icon.active : sn.icon.inactive"/>
            <p class="font-medium">{{ sn.provider.toUpperCase() }}</p>
          </div>

          <UButton
              v-if="sn.active"
              size="xs"
              color="neutral"
              variant="soft"
              :loading="busyProvider === sn.provider"
              @click="unlink(sn.provider)"
          >
            {{ $t('profile.unlink') }}
          </UButton>
          <!-- Seuls les fournisseurs câblés dans `utils/providers/AuthProviders.ts` peuvent être liés. -->
          <UButton
              v-else-if="canLink(sn.provider)"
              size="xs"
              @click="signIn(sn.provider, 'link')"
          >
            {{ $t('profile.link') }}
          </UButton>
          <span v-else class="text-gray-400">{{ $t('profile.notConfigured') }}</span>
        </div>

        <p v-if="!userStore.hasPassword" class="text-gray-500">
          {{ $t('profile.noPasswordHelp') }}
          (<code>infra/scripts/admin.sh &lt;app&gt; &lt;env&gt; set-password &lt;compte&gt;</code>).
        </p>
      </div>
    </UCard>

    <div class="flex justify-end">
      <UButton
          color="error"
          variant="soft"
          icon="i-heroicons-arrow-right-on-rectangle"
          @click="logout"
      >
        {{ $t('profile.logout') }}
      </UButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import {useUserStore} from "~/stores/UserStore";
import {useAuthStore} from "~/stores/AuthStore";
import {useAuthService} from "~/utils/services/AuthService";

definePageMeta({
  middleware: 'auth'
});
const {t} = useI18n();
const authStore = useAuthStore()
const userStore = useUserStore();
const toast = useToast();
const {signIn, providers} = useAuthService();
const user = computed(() => userStore.user);

onMounted(async () => {
  await Promise.all([userStore.fetchProfile(), userStore.fetchSocialNetworks()]);
  emailInput.value = user.value.email ?? '';
});

/* --- E-mail --- */
const emailInput = ref('');
const currentPassword = ref('');
const emailSaving = ref(false);
const resending = ref(false);
const emailChanged = computed(() => emailInput.value.trim() !== (user.value.email ?? ''));

async function saveEmail() {
  emailSaving.value = true;
  const res = await userStore.changeEmail(emailInput.value.trim(), currentPassword.value || undefined);
  emailSaving.value = false;

  if (res.success) {
    currentPassword.value = '';
    emailInput.value = user.value.email ?? '';
    toast.add({
      title: '',
      description: t('profile.emailSaved'),
      color: 'success'
    });
  }
  // Les refus (mot de passe, adresse déjà prise...) sont affichés par useCustomApiFetch.
}

async function resend() {
  resending.value = true;
  const res = await userStore.resendConfirmation();
  resending.value = false;

  if (res.success) {
    toast.add({title: '', description: t('profile.resent'), color: 'success'});
  }
}

/* --- Connexions --- */
interface SocialNetworksAvailablesInterface {
  provider: string;
  icon: { active: string | null, inactive: string },
  color?: string,
  active?: boolean
}

const socialNetworksAvailables: SocialNetworksAvailablesInterface[] = [
  {provider: 'google', icon: {active: null, inactive: 'akar-icons:google-contained-fill'}, color: 'red'},
  {provider: 'discord', icon: {active: 'skill-icons:discord', inactive: 'ic:baseline-discord'}},
  {provider: 'facebook', icon: {active: null, inactive: 'entypo-social:facebook'}, color: 'blue'},
  {provider: 'twitter', icon: {active: null, inactive: 'entypo-social:twitter'}, color: 'cyan'},
];

const socialNetworks = computed((): SocialNetworksAvailablesInterface[] => socialNetworksAvailables.map(sna => ({
  ...sna,
  active: user.value.socialNetworks?.includes(sna.provider)
})));

const busyProvider = ref<string | null>(null);

function canLink(provider: string): boolean {
  return providers.some(p => p.id === provider);
}

async function unlink(provider: string) {
  busyProvider.value = provider;
  const res = await authStore.unlinkProvider(provider);
  busyProvider.value = null;

  if (res.success) {
    await userStore.fetchSocialNetworks();
    toast.add({title: '', description: t('profile.unlinked'), color: 'success'});
  }
  // 409 LAST_LOGIN_METHOD : message affiché par useCustomApiFetch.
}

async function logout() {
  await authStore.logout();
  await userStore.clear();
  navigateTo('/')
}

</script>
