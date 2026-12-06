<template>
  <NuxtLink
      :to="{ path: `/matches/${match.matchId}`, query: { puuid: player.puuid } }"
      :class="[
        'af-rise block rounded-sm border border-default/60 border-l-4 px-3 py-2 backdrop-blur-sm transition hover:border-primary/50 hover:shadow-[0_0_14px_var(--af-glow)]',
        match.remake ? 'border-neutral-400 bg-neutral-500/10' : player.win ? 'border-blue-500 bg-blue-500/10' : 'border-red-500 bg-red-500/10',
      ]"
  >
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <!-- Résultat, mode, durée -->
      <div class="w-28 text-xs shrink-0">
        <p :class="['font-bold text-sm', match.remake ? 'text-muted' : player.win ? 'text-blue-500' : 'text-red-500']">
          {{ match.remake ? $t('match.result.remake') : player.win ? $t('match.result.win') : $t('match.result.loss') }}
        </p>
        <p class="text-default">{{ queueName(match.queueId, match.gameMode, t) }}</p>
        <p class="text-muted">{{ formatClock(match.duration) }} · {{ timeAgo(match.gameCreation, t, locale) }}</p>
      </div>

      <!-- Champion, sorts, runes -->
      <div class="flex items-center gap-2">
        <MatchChampionPortrait :champion-name="player.championName" :level="player.champLevel" :size="52"/>
        <MatchSummonerPerks :participant="player"/>
      </div>

      <!-- KDA -->
      <div class="w-24 text-center">
        <p class="font-semibold">
          {{ player.kills }} / <span class="text-red-500">{{ player.deaths }}</span> / {{ player.assists }}
        </p>
        <p class="text-xs text-muted">{{ kdaRatio(player, t) }} KDA</p>
        <p v-if="player.largestMultiKill >= 2" class="text-xs text-warning font-medium">{{ player.largestMultiKill <= 4 ? $t(`match.multi.${player.largestMultiKill}`) : $t('match.multi.penta') }}</p>
      </div>

      <!-- Statistiques -->
      <div class="text-xs text-muted w-28 space-y-0.5">
        <p>{{ player.cs }} CS ({{ csPerMinute(player.cs, match.duration) }}/min)</p>
        <p>{{ $t('match.vision') }} {{ player.visionScore }} · {{ player.wardsPlaced }}/{{ player.wardsKilled }}</p>
        <p>{{ compact(player.gold) }} {{ $t('match.goldUnit') }}</p>
        <p v-if="match.teamKills">PK {{ Math.round(((player.kills + player.assists) / match.teamKills) * 100) }} %</p>
      </div>

      <!-- Dégâts -->
      <div class="text-xs w-28">
        <p class="text-muted">{{ $t('match.damageLabel') }} {{ compact(player.damageToChampions) }}
          <span v-if="match.teamDamage">({{ Math.round((player.damageToChampions / match.teamDamage) * 100) }} %)</span>
        </p>
        <div class="h-1.5 rounded bg-elevated mt-1 overflow-hidden">
          <div
              class="h-full bg-orange-500"
              :style="{ width: `${match.teamDamage ? Math.min(100, (player.damageToChampions / match.teamDamage) * 100) : 0}%` }"
          />
        </div>
        <p class="text-muted mt-1">{{ $t('match.damageTaken') }} {{ compact(player.damageTaken) }}</p>
      </div>

      <!-- Objets -->
      <MatchItemSlots :items="player.items"/>

      <!-- Équipes -->
      <div class="hidden xl:flex gap-3 ml-auto text-[11px]">
        <ul v-for="teamId in [BLUE_TEAM, RED_TEAM]" :key="teamId" class="space-y-0.5">
          <li v-for="p in teamPlayers(teamId)" :key="p.puuid" class="flex items-center gap-1 w-28">
            <MatchChampionPortrait :champion-name="p.championName" :size="16"/>
            <span :class="['truncate', p.puuid === player.puuid ? 'font-bold' : 'text-muted']">{{ p.riotId.split('#')[0] }}</span>
          </li>
        </ul>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import {
  BLUE_TEAM, RED_TEAM, compact, csPerMinute, formatClock, kdaRatio, queueName, timeAgo,
} from "~/utils/functions/match";
import type {MatchSummaryInterface} from "~/utils/interfaces/MatchInterface";

const props = defineProps<{ match: MatchSummaryInterface }>();

const {t, locale} = useI18n();

const player = computed(() => props.match.player);
const teamPlayers = (teamId: number) => props.match.players.filter((p) => p.teamId === teamId);
</script>
