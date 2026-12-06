import {defineStore} from 'pinia';
import {ref} from 'vue';
import {useCustomApiFetch} from "~/composables/useCustomApiFetch";
import type ResponseApiInterface from "~/utils/interfaces/ResponseApiInterface";
import type {
  MatchInterface,
  StaticDataInterface,
  TimelineInterface,
} from "~/utils/interfaces/MatchInterface";

export const useMatchStore = defineStore('matches', () => {

  // Dependancies
  const customApiFetch = useCustomApiFetch();

  // State
  const state = {
    /** Noms et images (objets, sorts, runes) : chargés une fois. */
    staticData: ref<StaticDataInterface | null>(null),
    /** Les parties déjà lues, par identifiant : une partie terminée ne change plus. */
    matches: ref<{ [matchId: string]: MatchInterface }>({}),
    /** Les timelines déjà lues ; `null` : cette partie n'en a pas. */
    timelines: ref<{ [matchId: string]: TimelineInterface | null }>({}),
  };

  // Actions
  const actions = {
    async fetchStatic(): Promise<boolean> {
      if (state.staticData.value) {
        return true;
      }

      const res = await customApiFetch('matches/static');
      if (res.success) {
        state.staticData.value = res.data;
      }

      return res.success;
    },
    /** Le résultat brut : l'écran distingue « joueur inconnu » (404) d'une panne. */
    async fetchHistory(riotId: string, platform: string, start = 0, count = 10): Promise<ResponseApiInterface> {
      const query = new URLSearchParams({riotId, platform, start: String(start), count: String(count)});

      return customApiFetch(`matches/history?${query.toString()}`);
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

  return {...state, ...actions};

});
