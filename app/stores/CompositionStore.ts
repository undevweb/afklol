import {defineStore} from 'pinia';
import {ref, watch} from 'vue';
import {useCustomApiFetch} from "~/composables/useCustomApiFetch";
import type {CompositionInterface} from "~/utils/interfaces/CompositionInterface";

export const useCompositionStore = defineStore('compositions', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();
  // Langue du site : l'API rend les textes et les noms des champions selon `?lang=`.
  const {$i18n} = useNuxtApp();

  // State
  const state = {
    list: ref<CompositionInterface[]>([]),
    /** Langue des données chargées : un changement de langue les remplace. */
    loadedLocale: ref($i18n.locale.value),
  };

  // Actions
  const actions = {
    async fetchList(): Promise<boolean> {
      if (state.loadedLocale.value !== $i18n.locale.value) {
        state.list.value = [];
        state.loadedLocale.value = $i18n.locale.value;
      }

      if (state.list.value.length > 0) {
        return true;
      }

      const res = await customApiFetch(`compositions?lang=${$i18n.locale.value}`);
      if (res.success) {
        state.list.value = res.data;
      }

      return res.success;
    },
  };

  // La page ouverte se met à jour quand la langue change.
  watch(() => $i18n.locale.value, async () => {
    if (state.list.value.length > 0) {
      await actions.fetchList();
    }
  });

  return {...state, ...actions};

});
