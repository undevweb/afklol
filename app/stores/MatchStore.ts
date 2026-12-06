import {defineStore} from 'pinia';
import {ref} from 'vue';
import {useCustomApiFetch} from "~/composables/useCustomApiFetch";
import type ResponseApiInterface from "~/utils/interfaces/ResponseApiInterface";
import type {
  MatchInterface,
  PlayerSuggestionInterface,
  StaticDataInterface,
  TimelineInterface,
} from "~/utils/interfaces/MatchInterface";

export const useMatchStore = defineStore('matches', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();
  const {$i18n} = useNuxtApp();
  const config = useRuntimeConfig();
  /** Langue du site → langue de Data Dragon. */
  const DDRAGON_LANGS: { [locale: string]: string } = {
    fr: 'fr_FR', en: 'en_US', es: 'es_ES', it: 'it_IT', de: 'de_DE',
  };

  // State
  const state = {
    /** Noms et images (objets, sorts, runes) : chargés une fois. */
    staticData: ref<StaticDataInterface | null>(null),
    staticLang: ref(''),
    /** Les parties déjà lues, par identifiant : une partie terminée ne change plus. */
    matches: ref<{ [matchId: string]: MatchInterface }>({}),
    /** Les timelines déjà lues ; `null` : cette partie n'en a pas. */
    timelines: ref<{ [matchId: string]: TimelineInterface | null }>({}),
  };

  // Actions
  const actions = {
    async fetchStatic(): Promise<boolean> {
      const lang = DDRAGON_LANGS[$i18n.locale.value] ?? 'fr_FR';

      if (state.staticData.value && state.staticLang.value === lang) {
        return true;
      }

      const res = await customApiFetch(`matches/static?lang=${lang}`);
      if (res.success) {
        state.staticData.value = res.data;
        state.staticLang.value = lang;
      }

      return res.success;
    },
    /** Le résultat brut : l'écran distingue « joueur inconnu » (404) d'une panne. */
    async fetchHistory(riotId: string, platform: string, start = 0, count = 10): Promise<ResponseApiInterface> {
      const query = new URLSearchParams({riotId, platform, start: String(start), count: String(count)});

      return customApiFetch(`matches/history?${query.toString()}`);
    },
    /** Les joueurs déjà cherchés dont le pseudo commence par la saisie. Silencieux : une panne n'affiche aucun message. */
    async fetchSuggestions(query: string, platform: string): Promise<PlayerSuggestionInterface[]> {
      try {
        const params = new URLSearchParams({q: query, platform});
        const data = await $fetch<PlayerSuggestionInterface[]>(`${config.public.apiUrl}players/suggestions?${params.toString()}`);

        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },
    async fetchMatch(matchId: string): Promise<MatchInterface | null> {
      if (!state.matches.value[matchId]) {
        const res = await customApiFetch(`matches/${encodeURIComponent(matchId)}`);
        if (!res.success) {
          return null;
        }

        state.matches.value[matchId] = res.data;
      }

      return state.matches.value[matchId];
    },
    /** Rend null quand Riot n'a pas de timeline pour cette partie (ou ne répond pas). */
    async fetchTimeline(matchId: string): Promise<TimelineInterface | null> {
      if (!(matchId in state.timelines.value)) {
        const res = await customApiFetch(`matches/${encodeURIComponent(matchId)}/timeline`);
        if (!res.success) {
          return null;
        }

        state.timelines.value[matchId] = res.data;
      }

      return state.timelines.value[matchId];
    },
  };

  // Un changement de langue recharge les noms déjà affichés.
  watch(() => $i18n.locale.value, () => {
    if (state.staticData.value) {
      actions.fetchStatic();
    }
  });

  return {...state, ...actions};

});
