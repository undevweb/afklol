import {defineStore} from 'pinia';
import {computed, ref} from 'vue';
import {useCustomApiFetch} from '~/composables/useCustomApiFetch';
import type {ItemInterface} from '~/utils/interfaces/ItemInterface';

export const useItemStore = defineStore('items', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();
  const {$i18n} = useNuxtApp();

  // State
  const state = {
    catalog: ref<ItemInterface[]>([]),
    /** Langue des données chargées : un changement de langue vide le cache. */
    loadedLocale: ref($i18n.locale.value),
  };

  // Getters
  const getters = {
    /** Les objets qu'un joueur peut acheter sur la Faille, sans objet de champion ni objet sans stat chiffrée. */
    buildable: computed(() => state.catalog.value
        .filter((item) => item.purchasable && !item.requiredChampion && item.gold.total > 0 && Object.keys(item.stats ?? {}).length > 0)
        .sort((a, b) => a.name.localeCompare(b.name, $i18n.locale.value))),
    getByKey: computed(() => (key: number): ItemInterface | null => state.catalog.value.find((item) => item.key === key) ?? null),
  };

  // Actions
  const actions = {
    async fetchCatalog(): Promise<boolean> {
      if (state.loadedLocale.value !== $i18n.locale.value) {
        state.catalog.value = [];
        state.loadedLocale.value = $i18n.locale.value;
      }
      if (state.catalog.value.length > 0) {
        return true;
      }

      const res = await customApiFetch(`items?lang=${$i18n.locale.value}`);
      if (res.success) {
        state.catalog.value = res.data;
      }

      return res.success;
    },
  };

  return {...state, ...getters, ...actions};

});
