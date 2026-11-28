import {useUserStore} from "~/stores/UserStore";

/**
 * Réserve une page aux administrateurs. Ce n'est qu'un confort d'affichage : l'API refuse de toute façon (`@Roles`).
 * À combiner avec `auth` : `definePageMeta({ middleware: ['auth', 'admin'] })`.
 */
export default defineNuxtRouteMiddleware(async () => {
    if (import.meta.client) {
        const userStore = useUserStore();
        await userStore.loadMe();
        if (!userStore.isAdmin) {
            return navigateTo('/');
        }
    }
});
