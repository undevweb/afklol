import {useUserStore} from "~/stores/UserStore";

export default defineNuxtRouteMiddleware(async () => {
    if(import.meta.client){
        const userStore = useUserStore();
        await userStore.loadMe();
        if (!userStore.isLogged) {
            return navigateTo('/auth/sign');
        }
    }
});
