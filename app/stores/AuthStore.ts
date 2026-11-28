import {defineStore} from 'pinia';
import type ResponseApiInterface from "~/utils/interfaces/ResponseApiInterface";

export const useAuthStore = defineStore('auth', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();

  // State
  const state = {

  };

  // Getters
  const getters = {

  };

  // Actions
  const actions = {

    /** Connexion par mot de passe : les jetons arrivent en cookies httpOnly, rien à stocker ici. */
    async authLocal(credentials: { username: string, password: string }): Promise<ResponseApiInterface> {
      return await customApiFetch('auth/local/login', {
        method: 'POST',
        body: credentials
      });
    },

    /** Création d'un compte à mot de passe (e-mail facultatif) ; la session est ouverte dans la foulée. */
    async registerLocal(account: { username: string, password: string, email?: string }): Promise<ResponseApiInterface> {
      return await customApiFetch('auth/local/register', {
        method: 'POST',
        body: account
      });
    },

    async confirmEmail(token: string): Promise<ResponseApiInterface> {
      return await customApiFetch(`auth/local/confirm/${encodeURIComponent(token)}`, {
        method: 'GET'
      });
    },

    /** Répond toujours `success` : on ne révèle pas si un compte existe pour cette adresse. */
    async forgotPassword(email: string): Promise<ResponseApiInterface> {
      return await customApiFetch('auth/local/forgot-password', {
        method: 'POST',
        body: { email }
      });
    },

    async resetPassword(token: string, password: string): Promise<ResponseApiInterface> {
      return await customApiFetch('auth/local/reset-password', {
        method: 'POST',
        body: { token, password }
      });
    },

    async exchangeCode(provider: string, code: string):Promise<void> {

      const res = await customApiFetch(`auth/${provider}/connect`, {
        method: 'POST',
        body: { code }
      })

      if (!res.success) {
        throw new Error(res.data?.message || 'Échec de la connexion');
      }
    },

    /** Lie un compte Google/Discord... au compte connecté (les jetons sont renouvelés par l'API). */
    async linkProvider(provider: string, code: string): Promise<ResponseApiInterface> {
      return await customApiFetch(`me/social-networks/${provider}/link`, {
        method: 'POST',
        body: { code }
      });
    },

    /** Délie un fournisseur ; l'API refuse (409 `LAST_LOGIN_METHOD`) si c'était la dernière façon de se connecter. */
    async unlinkProvider(provider: string): Promise<ResponseApiInterface> {
      return await customApiFetch(`me/social-networks/${provider}`, {
        method: 'DELETE'
      });
    },

    async logout() {
      const res = await customApiFetch(`auth/logout`, {
        method: 'POST'
      });

      if (!res.success) {
        throw new Error(res.data?.message || 'Échec de la déconnexion');
      }
    },
  };

  return { ...state, ...getters, ...actions };
});
