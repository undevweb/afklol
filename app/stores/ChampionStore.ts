import {defineStore} from 'pinia';
import {computed, ref} from 'vue';
import {useCustomApiFetch} from "~/composables/useCustomApiFetch";
import type {ChampionInterface, ChampionSummaryInterface} from "~/utils/interfaces/ChampionInterface";

export const useChampionStore = defineStore('champions', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();

  // State
  const state = {
    catalog: ref<ChampionSummaryInterface[]>([]),
    /** Les fiches déjà chargées, par clé Riot : un champion revu ne rappelle pas l'API. */
    details: ref<{ [key: number]: ChampionInterface }>({}),
  };

  // Getters
  const getters = {
    getByKey: computed(() => (key: number): ChampionInterface | null => state.details.value[key] ?? null),
    /** Les champions dont le nom commence par `keyword` (sans tenir compte de la casse) ; tous si le mot est vide. */
    search: computed(() => (keyword: string): ChampionSummaryInterface[] => {
      const wanted = keyword.trim().toLowerCase();

      return wanted
          ? state.catalog.value.filter((champion) => champion.name.toLowerCase().startsWith(wanted))
          : state.catalog.value;
    }),
  };

  // Actions
  const actions = {
    async fetchCatalog(): Promise<boolean> {
      if (state.catalog.value.length > 0) {
        return true;
      }

      const res = await customApiFetch('champions');
      if (res.success) {
        state.catalog.value = res.data;
      }

      return res.success;
    },
    /** Rend la fiche, ou null si elle n'existe pas (clé inconnue) ou si l'API ne répond pas. */
    async fetchOne(key: number): Promise<ChampionInterface | null> {
      if (!state.details.value[key]) {
        const res = await customApiFetch(`champions/${key}`);
        if (!res.success) {
          return null;
        }

        state.details.value[key] = res.data;
      }

      return state.details.value[key];
    },
  };

  return {...state, ...getters, ...actions};

});
