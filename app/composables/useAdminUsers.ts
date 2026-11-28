import type {AdminUserInterface} from "~/utils/interfaces/AdminUserInterface";

/**
 * Liste des comptes de l'administration (`/admin/users`) : état de l'écran seul, une instance neuve à chaque appel.
 * Tout passe par l'API (`GET users`, `PUT users/:id/roles`, `DELETE users/:id`) ; les refus (dernier administrateur,
 * soi-même...) arrivent en 409 et sont affichés par `useCustomApiFetch`.
 */
export function useAdminUsers() {
  const customApiFetch = useCustomApiFetch();

  const items = ref<AdminUserInterface[]>([]);
  const roles = ref<string[]>([]);
  const total = ref(0);
  const page = ref(1);
  const search = ref('');
  const loading = ref(false);
  const rowsPerPage = 20;

  async function fetchUsers() {
    loading.value = true;

    const query = new URLSearchParams({page: String(page.value), rowsPerPage: String(rowsPerPage)});
    if (search.value.trim()) {
      query.set('search', search.value.trim());
    }

    const res = await customApiFetch(`users?${query.toString()}`);
    loading.value = false;

    // Ne remettre la liste à zéro que sur un succès : un échec garde ce qui est affiché.
    if (res.success) {
      items.value = res.data.data;
      total.value = res.data.total;
    }
  }

  async function fetchRoles() {
    const res = await customApiFetch('role');

    if (res.success) {
      const list: Array<{ label?: string }> = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
      roles.value = list.map(r => r.label ?? '').filter(Boolean);
    }
  }

  /** Remplace les rôles d'un compte ; recharge la liste dans tous les cas pour que les cases reflètent la base. */
  async function setRoles(user: AdminUserInterface, labels: string[]): Promise<boolean> {
    const res = await customApiFetch(`users/${user.id}/roles`, {method: 'PUT', body: {roles: labels}});
    await fetchUsers();

    return res.success;
  }

  async function remove(user: AdminUserInterface): Promise<boolean> {
    const res = await customApiFetch(`users/${user.id}`, {method: 'DELETE'});
    await fetchUsers();

    return res.success;
  }

  return {items, roles, total, page, search, loading, rowsPerPage, fetchUsers, fetchRoles, setRoles, remove};
}
