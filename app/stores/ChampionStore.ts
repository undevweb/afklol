import {defineStore} from 'pinia';
import {computed, ref, watch} from 'vue';
import {useCustomApiFetch} from "~/composables/useCustomApiFetch";
import type {ChampionInterface, ChampionSummaryInterface} from "~/utils/interfaces/ChampionInterface";

export const useChampionStore = defineStore('champions', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();
  // Langue du site (fr, en, es, it, de) : l'API traduit le contenu de jeu selon `?lang=`.
  const {$i18n} = useNuxtApp();
  const lang = () => `?lang=${$i18n.locale.value}`;

  // State
  const state = {
    catalog: ref<ChampionSummaryInterface[]>([]),
    /** Les fiches déjà chargées, par clé Riot : un champion revu ne rappelle pas l'API. */
    details: ref<{ [key: number]: ChampionInterface }>({}),
    /** Langue des données chargées : un changement de langue vide les caches. */
    loadedLocale: ref($i18n.locale.value),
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
    /** Oublie les données d'une autre langue que la langue courante. */
    resetIfLocaleChanged(): void {
      if (state.loadedLocale.value !== $i18n.locale.value) {
        state.catalog.value = [];
        state.details.value = {};
        state.loadedLocale.value = $i18n.locale.value;
      }
    },
    async fetchCatalog(): Promise<boolean> {
      actions.resetIfLocaleChanged();

      if (state.catalog.value.length > 0) {
        return true;
      }

      const res = await customApiFetch(`champions${lang()}`);
      if (res.success) {
        state.catalog.value = res.data;
      }

      return res.success;
    },
    /** Rend la fiche, ou null si elle n'existe pas (clé inconnue) ou si l'API ne répond pas. */
    async fetchOne(key: number): Promise<ChampionInterface | null> {
      actions.resetIfLocaleChanged();

      if (!state.details.value[key]) {
        const res = await customApiFetch(`champions/${key}${lang()}`);
        if (!res.success) {
          return null;
        }

        state.details.value[key] = res.data;
      }

      return state.details.value[key];
    },
  };

  // Les écrans qui lisent le catalogue (barre de choix, tableau des parties) se mettent à jour d'eux-mêmes.
  watch(() => $i18n.locale.value, async () => {
    const hadCatalog = state.catalog.value.length > 0;

    actions.resetIfLocaleChanged();
    if (hadCatalog) {
      await actions.fetchCatalog();
    }
  });

  return {...state, ...getters, ...actions};

});
