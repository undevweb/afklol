<template>
  <ClientOnly>
  <UHeader>
    <template #left>
      <NuxtLink to="/" class="group flex items-center gap-2">
        <UIcon name="i-lucide-hexagon" class="size-6 text-primary transition-transform duration-500 group-hover:rotate-60" />
        <span class="font-display text-xl font-bold tracking-[0.25em] text-primary">AFKLOL</span>
      </NuxtLink>
    </template>

    <UNavigationMenu :items="items" variant="link"/>

    <template #right>
      <UColorModeButton/>

      <template v-if="userStore.isLogged">
        <UButton
            label="Profil"
            icon="line-md:account"
            color="neutral"
            variant="outline"
            to="/user/profile"
            class="hidden lg:inline-flex"
        />
        <UButton
            color="error"
            variant="soft"
            icon="i-heroicons-arrow-right-on-rectangle"
            @click="logout"
        />
      </template>
      <UButton
          v-else
          label="Connexion"
          icon="line-md:account"
          color="neutral"
          variant="outline"
          to="/auth/sign"
          class="hidden lg:inline-flex"
      />
    </template>

    <template #body>
      <UNavigationMenu
          :items="items"
          orientation="vertical"
          class="-mx-2.5"
      />
    </template>
  </UHeader>
  </ClientOnly>
</template>
<script setup lang="ts">
import {useUserStore} from "~/stores/UserStore";
import {useAuthStore} from "~/stores/AuthStore";
const route = useRoute();
const {t} = useI18n();
const userStore = useUserStore();
const authStore = useAuthStore();

const items = computed(() => [
  {label: 'Champions', to: '/champions', active: route.path.startsWith('/champions')},
  {label: 'Parties', to: '/matches', active: route.path.startsWith('/matches')},
  {label: t('compositions.nav'), to: '/compositions', active: route.path.startsWith('/compositions')},
  {label: 'Théorycraft', to: '/theory-craft/waves', active: route.path.startsWith('/theory-craft')},
  // Visible des seuls administrateurs ; l'API garde le dernier mot (`@Roles(ADMIN)`).
  ...(userStore.isAdmin ? [{label: 'Utilisateurs', to: '/admin/users', active: route.path.startsWith('/admin')}] : [])
]);

async function logout() {
  await authStore.logout();
  await userStore.clear();
  navigateTo('/')
}
</script>
