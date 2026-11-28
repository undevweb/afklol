import type { Ref } from 'vue';
import { useCustomApiFetch } from '~/composables/useCustomApiFetch';

export function crudActions<T>(
    items: Ref<Record<string, T>>,
    endpoint: string,
    endpointParent: string | null = null
) {
    const normalize = (data: T[]) => {
        data.forEach((item: any) => {
            if ('id' in item) {
                items.value[item.id] = { ...item };
            }
        });
    };

    return {
        normalize,

        async fetchAll() {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(endpoint, { method: 'GET' });

            if (result.success) {
                normalize(result.data);
            }
        },

        async fetchAllPaginated() {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(endpoint, { method: 'GET' });

            if (result.success) {
                normalize(result.data.data);
            }
        },

        async find(params: string) {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(`${endpoint}?${params}`, { method: 'GET' });

            if (result.success) {
                normalize(result.data.data);
            }
        },

        async fetchBySlug(slug: string) {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(`${endpoint}/${slug}`, { method: 'GET' });

            if (result.success) {
                normalize([result.data]);
            }
        },

        async fetchOne(id: string) {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(`${endpoint}/${id}`, { method: 'GET' });

            if (result.success) {
                normalize([result.data]);
            }
        },

        async post(item: T) {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(endpoint, {
                method: 'POST',
                body: item,
            });

            if (result.success) {
                normalize([result.data]);
            }
        },

        async put(id: string, updatedItem: T) {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(`${endpoint}/${id}`, {
                method: 'PUT',
                body: updatedItem,
            });

            if (result.success) {
                items.value[id] = { ...items.value[id], ...result.data };
            }
        },

        async delete(id: string) {
            const apiFetch = useCustomApiFetch();
            const result = await apiFetch(`${endpoint}/${id}`, { method: 'DELETE' });

            if (result.success) {
                delete items.value[id];
            }
        },
    };
}
