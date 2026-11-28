<template>
  <section class="max-w-6xl mx-auto p-6 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Utilisateurs</h1>

      <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Rechercher (identifiant, nom, e-mail)"
          class="w-full sm:w-80"
          data-testid="admin-users-search"
      />
    </div>

    <UCard>
      <div class="overflow-x-auto">
        <table class="w-full text-sm" data-testid="admin-users-table">
          <thead>
            <tr class="text-left text-gray-500">
              <th class="py-2 pr-4 font-medium">Compte</th>
              <th class="py-2 pr-4 font-medium">E-mail</th>
              <th class="py-2 pr-4 font-medium">Rôles</th>
              <th class="py-2 font-medium text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr
                v-for="u in items"
                :key="u.id"
                class="border-t border-default align-top"
                :data-testid="`admin-user-${u.username}`"
            >
              <td class="py-3 pr-4">
                <p class="font-medium">{{ u.displayName || u.username }}</p>
                <p class="text-gray-500">@{{ u.username }}<span v-if="isSelf(u)"> · vous</span></p>
              </td>

              <td class="py-3 pr-4">
                <template v-if="u.email">
                  {{ u.email }}
                  <UBadge v-if="!u.emailVerified" color="warning" variant="soft" size="sm">non confirmée</UBadge>
                </template>
                <span v-else class="text-gray-400">—</span>
              </td>

              <td class="py-3 pr-4">
                <div class="flex flex-wrap gap-x-4 gap-y-1">
                  <UCheckbox
                      v-for="role in roles"
                      :key="role"
                      :label="role"
                      :model-value="hasRole(u, role)"
                      :disabled="busyId === u.id || (role === 'ADMIN' && isSelf(u))"
                      :data-testid="`admin-role-${u.username}-${role}`"
                      @update:model-value="toggleRole(u, role, $event === true)"
                  />
                </div>
              </td>

              <td class="py-3 text-right">
                <UButton
                    size="xs"
                    color="error"
                    variant="soft"
                    icon="i-lucide-trash-2"
                    :disabled="isSelf(u) || busyId === u.id"
                    :data-testid="`admin-delete-${u.username}`"
                    @click="toDelete = u"
                >
                  Supprimer
                </UButton>
              </td>
            </tr>

            <tr v-if="!loading && items.length === 0">
              <td colspan="4" class="py-6 text-center text-gray-500">Aucun compte.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="total > rowsPerPage" class="flex justify-center pt-4">
        <UPagination v-model:page="page" :items-per-page="rowsPerPage" :total="total"/>
      </div>
    </UCard>

    <!-- Confirmation avant suppression : irréversible -->
    <UModal v-model:open="confirmOpen" title="Supprimer ce compte ?">
      <template #body>
        <p v-if="toDelete">
          Le compte <strong>@{{ toDelete.username }}</strong> et ses données seront supprimés définitivement.
        </p>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton color="neutral" variant="soft" @click="toDelete = null">Annuler</UButton>
          <UButton color="error" :loading="deleting" data-testid="admin-delete-confirm" @click="confirmDelete">
            Supprimer
          </UButton>
        </div>
      </template>
    </UModal>
  </section>
</template>

<script setup lang="ts">
import {useUserStore} from "~/stores/UserStore";
import type {AdminUserInterface} from "~/utils/interfaces/AdminUserInterface";

definePageMeta({
  middleware: ['auth', 'admin']
});

const userStore = useUserStore();
const toast = useToast();
const {items, roles, total, page, search, loading, rowsPerPage, fetchUsers, fetchRoles, setRoles, remove} = useAdminUsers();

const busyId = ref<string | null>(null);
const toDelete = ref<AdminUserInterface | null>(null);
const deleting = ref(false);
const confirmOpen = computed({
  get: () => toDelete.value !== null,
  set: (open: boolean) => {
    if (!open) {
      toDelete.value = null;
    }
  }
});

function isSelf(u: AdminUserInterface): boolean {
  return u.id === userStore.user.id;
}

function hasRole(u: AdminUserInterface, role: string): boolean {
  return !!u.roles?.some(r => r.label === role);
}

async function toggleRole(u: AdminUserInterface, role: string, checked: boolean) {
  const current = (u.roles ?? []).map(r => r.label);
  const next = checked ? [...new Set([...current, role])] : current.filter(label => label !== role);

  busyId.value = u.id;
  const ok = await setRoles(u, next);
  busyId.value = null;

  if (ok) {
    toast.add({title: '', description: `Rôles de @${u.username} mis à jour.`, color: 'success'});
  }
  // Un refus (dernier administrateur...) est affiché par useCustomApiFetch ; la liste a été rechargée.
}

async function confirmDelete() {
  if (!toDelete.value) {
    return;
  }

  const target = toDelete.value;
  deleting.value = true;
  const ok = await remove(target);
  deleting.value = false;
  toDelete.value = null;

  if (ok) {
    toast.add({title: '', description: `Compte @${target.username} supprimé.`, color: 'success'});
  }
}

// Recherche : on attend la fin de la frappe, puis on repart de la première page. Un changement de page recharge
// tout de suite (si la recherche ramène à la page 1 depuis une autre, c'est ce changement qui recharge).
let timer: ReturnType<typeof setTimeout> | undefined;
watch(search, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (page.value !== 1) {
      page.value = 1;
    } else {
      void fetchUsers();
    }
  }, 300);
});
watch(page, fetchUsers);
onBeforeUnmount(() => clearTimeout(timer));

onMounted(async () => {
  await Promise.all([fetchRoles(), fetchUsers()]);
});
</script>
