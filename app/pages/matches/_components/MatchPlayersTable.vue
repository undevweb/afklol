<template>
  <section class="space-y-2">
    <h3 class="text-lg font-semibold">Joueurs à {{ formatClock(time / 1000) }}</h3>

    <div class="overflow-x-auto rounded-md border border-default">
      <table class="w-full text-sm min-w-[40rem]">
        <thead class="text-xs text-muted">
        <tr class="text-left">
          <th class="px-3 py-1.5 font-normal">Joueur</th>
          <th class="px-2 font-normal">KDA</th>
          <th class="px-2 font-normal">Objets</th>
          <th class="px-2 font-normal text-right">CS</th>
          <th class="px-2 font-normal text-right">Or total</th>
        </tr>
        </thead>
        <tbody v-for="team in teams" :key="team.teamId">
        <tr
            :class="[team.teamId === BLUE_TEAM ? 'bg-blue-500/15' : 'bg-red-500/15', 'text-xs font-semibold']"
        >
          <td class="px-3 py-1">{{ team.teamId === BLUE_TEAM ? 'Équipe bleue' : 'Équipe rouge' }}</td>
          <td class="px-2">{{ team.kills }}</td>
          <td class="px-2"/>
          <td class="px-2 text-right">{{ team.cs }}</td>
          <td class="px-2 text-right">{{ compact(team.gold) }}</td>
        </tr>
        <tr
            v-for="row in team.rows"
            :key="row.player.participantId"
            :class="['border-t border-default', row.player.puuid === highlightPuuid ? 'bg-primary/10' : '']"
        >
          <td class="px-3 py-1">
            <div class="flex items-center gap-2">
              <MatchChampionPortrait :champion-name="row.player.championName" :level="row.stats.level" :size="34"/>
              <span class="truncate max-w-32" :title="row.player.riotId">{{ row.player.riotId.split('#')[0] }}</span>
            </div>
          </td>
          <td class="px-2 whitespace-nowrap tabular-nums">
            {{ row.score.kills }}/<span class="text-red-500">{{ row.score.deaths }}</span>/{{ row.score.assists }}
          </td>
          <td class="px-2"><MatchItemSlots :items="row.items" :size="24"/></td>
          <td class="px-2 text-right tabular-nums">{{ row.stats.cs }}</td>
          <td class="px-2 text-right tabular-nums">{{ row.stats.gold.toLocaleString('fr-FR') }}</td>
        </tr>
        </tbody>
      </table>
    </div>
    <p class="text-xs text-muted">
      Objets reconstitués d'après les achats et ventes de la timeline : approximatifs (améliorations de bottes,
      objets de quête et consommables non suivis). Or, sbires et niveau interpolés entre deux images.
    </p>
  </section>
</template>

<script setup lang="ts">
import {BLUE_TEAM, RED_TEAM, compact, formatClock, inventoryAt, isMapEvent, scoreAt, statsAt} from "~/utils/functions/match";
import type {MatchInterface, TimelineInterface} from "~/utils/interfaces/MatchInterface";

const props = defineProps<{
  match: MatchInterface;
  timeline: TimelineInterface;
  time: number;
  highlightPuuid: string;
}>();

const killEvents = computed(() => props.timeline.events.filter((event) => event.type === 'CHAMPION_KILL'));
/** Les évènements d'objets de chaque joueur, une fois pour toutes (la lecture rappelle le calcul à chaque image). */
const itemEvents = computed(() => {
  const byPlayer = new Map<number, typeof props.timeline.events>();

  props.timeline.events
      .filter((event) => !isMapEvent(event) && event.participantId)
      .forEach((event) => byPlayer.set(event.participantId!, [...(byPlayer.get(event.participantId!) ?? []), event]));

  return byPlayer;
});

const teams = computed(() => [BLUE_TEAM, RED_TEAM].map((teamId) => {
  const rows = props.match.participants
      .filter((player) => player.teamId === teamId)
      .map((player) => ({
        player,
        stats: statsAt(props.timeline.frames, player.participantId, props.time),
        score: scoreAt(killEvents.value, player.participantId, props.time),
        items: inventoryAt(itemEvents.value.get(player.participantId) ?? [], props.time),
      }));

  return {
    teamId,
    rows,
    kills: rows.reduce((sum, row) => sum + row.score.kills, 0),
    cs: rows.reduce((sum, row) => sum + row.stats.cs, 0),
    gold: rows.reduce((sum, row) => sum + row.stats.gold, 0),
  };
}));
</script>
