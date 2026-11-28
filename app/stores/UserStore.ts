import {defineStore} from 'pinia';
import {ref} from 'vue';
import {useCustomApiFetch} from "~/composables/useCustomApiFetch";
import type {UserInterface} from "~/utils/interfaces/UserInterface";

export const useUserStore = defineStore('user', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();

  // State
  const state = {
    user : ref<UserInterface>({}),
  };

  // Getters
  const getters = {
    isLogged : computed(() => !!state.user.value.id),
    getMe : computed(() => state.user),
    isAdmin : computed(() => !!state.user.value.roles?.includes('ADMIN')),
    /** Un compte avec mot de passe a un `local` parmi ses connexions (voir `fetchSocialNetworks`). */
    hasPassword : computed(() => !!state.user.value.socialNetworks?.includes('local')),
  };

  // Actions
  const actions = {
    normalize(user:UserInterface){
      state.user.value = {
        ...user,
      };
    },
    async loadMe(){
        if(getters.isLogged.value){
          return;
        }
        const { data } = await customApiFetch(`users/me`, { method: 'GET' });
        this.normalize(data);
        this.persist();
    },
    async fetchSocialNetworks() {
      const res = await customApiFetch(`me/social-networks`, { method: 'GET' });
      if (res.success) {
        state.user.value.socialNetworks = res.data;
      }
    },
    /** L'e-mail et son état de confirmation ne sont pas dans le jeton (`users/me`) : ils viennent de `users/profile`. */
    async fetchProfile() {
      const res = await customApiFetch(`users/profile`, { method: 'GET' });
      if (res.success) {
        state.user.value = {
          ...state.user.value,
          email: res.data.email,
          emailVerified: res.data.emailVerified,
          displayName: res.data.displayName,
          roles: res.data.roles,
        };
      }
    },
    /** Change l'adresse du compte (non confirmée tant que le lien reçu n'est pas ouvert). */
    async changeEmail(email: string, currentPassword?: string) {
      const res = await customApiFetch(`me/email`, {
        method: 'PUT',
        body: { email, ...(currentPassword ? { currentPassword } : {}) },
      });
      if (res.success) {
        state.user.value.email = res.data.email;
        state.user.value.emailVerified = res.data.emailVerified;
      }

      return res;
    },
    async resendConfirmation() {
      return await customApiFetch(`me/email/verification`, { method: 'POST' });
    },
    async search(username: string){
      const { data } = await customApiFetch(`users/?username=${username}`, { method: 'GET' });
      return data
    },
    clear(){
      localStorage.removeItem('me');
      state.user.value = {};
    },
    persist(){
      if (localStorage && import.meta.client){
        localStorage.setItem('me', JSON.stringify({
          ...state.user.value
        }));
      }
    },
    awake() {
      if (localStorage && import.meta.client && localStorage.getItem('me') !== null) {
        const user = JSON.parse(localStorage.getItem('me') ?? '{}');
        this.normalize(user);
      }

    },
  };

  return { ...state, ...getters, ...actions };
});
