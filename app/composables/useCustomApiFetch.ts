import type ResponseApiInterface from "~/utils/interfaces/ResponseApiInterface";
import {useUserStore} from "~/stores/UserStore";
import {apiRefusalMessage} from "~/utils/functions/apiRefusal";

export const useCustomApiFetch = () => {
  const toast = useToast();
  // Capturé ici : après un `await`, le contexte Nuxt n'est plus disponible.
  const t = useNuxtApp().$i18n.t;
  const config = useRuntimeConfig();
  const userStore = useUserStore();

  return async (request: string, opts: Record<string, any> = {}): Promise<ResponseApiInterface> => {
    try {
      const data = await $fetch(config.public.apiUrl + request, {
        method: opts.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...opts.headers
        },
        body: opts.body,
        credentials: 'include', // cookies httpOnly
      })

      return { success: true, data }
    } catch (error: any) {
      const status = error?.status
      const data = error?.data

      if (status === 401) {
        try {
          await $fetch(config.public.apiUrl + 'auth/refresh', { method: 'POST', credentials: 'include' })

          // retry
          const data =  await $fetch(config.public.apiUrl + request, {
            method: opts.method || 'GET',
            headers: { 'Content-Type': 'application/json', ...opts.headers },
            body: opts.body,
            credentials: 'include'
          });
          return { success: true, data };
        } catch(e) {
          userStore.user = {};
          // `auth/...` : un mot de passe refusé à la connexion répond aussi 401, ce n'est pas une session expirée.
          // `users/me` : le middleware d'authentification décide lui-même de la redirection.
          if (import.meta.client && request !== 'users/me' && !request.startsWith('auth/')) {
            navigateTo('/auth/sign');
          }

          return { success: false, data, status };
        }
      }

      if(status === 403){
        //toast.add({color:'error',description:'Vous n\'avez pas les droits pour accéder à cette ressource'});
        return { success: false, data, status };
      }

      // Refus « métier » : un code dans `data.message` (EMAIL_ALREADY_USED, LAST_ADMIN...) traduit en toast ici,
      // une seule fois (voir `utils/functions/apiRefusal.ts`). Un 400 sans code connu (validation) reste silencieux.
      if (status === 400 || status === 404 || status === 409) {
        const refusal = apiRefusalMessage(data?.message, t);
        if (refusal) {
          toast.add({ title: t('refusal.title'), description: refusal, color: 'warning' });
        }

        return { success: false, data, status }
      }

      // Historique de parties : Riot limite le débit (429) ou ne répond pas (502) ; les 404 (joueur, partie, timeline)
      // sont traités par l'écran.
      if (status === 429 || status === 502) {
        // L'historique affiche lui-même son message : pas de doublon en toast.
        if (!request.startsWith('matches/history')) toast.add({
          title: status === 429 ? t('http.tooManyTitle') : t('http.riotDownTitle'),
          description: status === 429
              ? t('http.tooManyText')
              : t('http.riotDownText'),
          color: 'warning',
        });
        return { success: false, data, status };
      }

      if (status === 500) {
        toast.add({
          title: t('common.error'),
          description: t('http.serverError'),
          color: "error",
        })
        return { success: false, data }
      }

      toast.add({
        title: t('common.error'),
        description: t('http.noServer'),
        color: "error",
      })
      return { success: false, data: 'ERROR_SERVER' }
    }
  }
}
