<template>
  <div class="space-y-6">
  <section v-for="team in match.teams" :key="team.teamId" class="hex-panel overflow-hidden">
    <header
        :class="[
          'flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 text-sm',
          match.remake ? 'bg-neutral-500/20' : team.win ? 'bg-blue-500/20' : 'bg-red-500/20',
        ]"
    >
      <h3 class="font-bold">
        {{ match.remake ? $t('match.result.remake') : team.win ? $t('match.result.win') : $t('match.result.loss') }}
        <span class="font-normal text-muted">{{ $t('match.teamLabel', {team: team.teamId === BLUE_TEAM ? $t('match.blueWord') : $t('match.redWord')}) }}</span>
      </h3>
      <span>{{ team.kills }} {{ $t('match.kills') }}</span>
      <span>{{ compact(team.gold) }} {{ $t('match.goldUnit') }}</span>
      <span class="text-muted">{{ $t('match.damageLabel') }} {{ compact(team.damage) }}</span>
      <ul class="flex flex-wrap gap-x-3 text-xs text-muted">
        <li v-for="objective in OBJECTIVES" :key="objective.key" :title="$t(`match.objectives.${objective.key}`)">
          {{ $t(`match.objectives.${objective.key}`) }} {{ team.objectives[objective.key]?.kills ?? 0 }}
        </li>
      </ul>
      <ul v-if="team.bans.length" class="flex gap-1 ml-auto items-center">
        <li class="text-xs text-muted mr-1">{{ $t('match.bans') }}</li>
        <li v-for="(ban, index) in team.bans" :key="index">
          <UAvatar :src="avatarOf(ban)" :alt="nameOf(ban)" size="2xs" :title="nameOf(ban)"/>
        </li>
      </ul>
    </header>

    <div class="overflow-x-auto">
      <table class="w-full text-sm min-w-[56rem]">
        <thead class="text-xs text-muted">
        <tr class="text-left">
          <th class="px-3 py-1.5 font-normal">{{ $t('match.cols.player') }}</th>
          <th class="px-2 font-normal">KDA</th>
          <th class="px-2 font-normal">{{ $t('match.cols.damage') }}</th>
          <th class="px-2 font-normal">{{ $t('match.cols.taken') }}</th>
          <th class="px-2 font-normal">{{ $t('match.cols.gold') }}</th>
          <th class="px-2 font-normal">CS</th>
          <th class="px-2 font-normal">{{ $t('match.cols.vision') }}</th>
          <th class="px-2 font-normal">{{ $t('match.cols.items') }}</th>
        </tr>
        </thead>
        <tbody>
        <tr
            v-for="p in playersOf(team.teamId)"
            :key="p.puuid"
            :class="['border-t border-default', p.puuid === highlightPuuid ? 'bg-primary/10' : '']"
        >
          <td class="px-3 py-1.5">
            <div class="flex items-center gap-2">
              <MatchChampionPortrait :champion-name="p.championName" :level="p.champLevel" :size="40"/>
              <MatchSummonerPerks :participant="p" :size="18"/>
              <div class="min-w-0">
                <NuxtLink
                    :to="{ path: '/matches', query: { riotId: p.riotId, platform: match.platform } }"
                    class="block truncate max-w-36 font-medium hover:underline"
                    :title="p.riotId"
                >{{ p.riotId.split('#')[0] }}</NuxtLink>
                <span class="text-xs text-muted">{{ positionName(p.position, t) || p.championName }}</span>
              </div>
            </div>
          </td>
          <td class="px-2 whitespace-nowrap">
            <p class="font-semibold">{{ p.kills }}/<span class="text-red-500">{{ p.deaths }}</span>/{{ p.assists }}</p>
            <p class="text-xs text-muted">{{ kdaRatio(p, t) }}
              <span v-if="p.largestMultiKill >= 2" class="text-warning">· {{ p.largestMultiKill <= 4 ? $t(`match.multiShort.${p.largestMultiKill}`) : $t('match.multiShort.penta') }}</span>
            </p>
          </td>
          <td class="px-2 w-36">
            <p class="text-xs">{{ compact(p.damageToChampions) }}</p>
            <div class="h-1.5 rounded bg-elevated overflow-hidden flex" :title="damageTitle(p)">
              <div class="h-full" :style="damageSlice(p, p.physicalDamage, 'rgb(249 115 22)')"/>
              <div class="h-full" :style="damageSlice(p, p.magicDamage, 'rgb(59 130 246)')"/>
              <div class="h-full" :style="damageSlice(p, p.trueDamage, 'rgb(229 231 235)')"/>
            </div>
          </td>
          <td class="px-2 text-xs whitespace-nowrap">
            <p>{{ compact(p.damageTaken) }}</p>
            <p class="text-muted">{{ $t('match.heal', {n: compact(p.healing)}) }}</p>
          </td>
          <td class="px-2 text-xs whitespace-nowrap">{{ compact(p.gold) }}</td>
          <td class="px-2 text-xs whitespace-nowrap">
            <p>{{ p.cs }}</p>
            <p class="text-muted">{{ $t('match.perMin', {n: csPerMinute(p.cs, match.duration)}) }}</p>
          </td>
          <td class="px-2 text-xs whitespace-nowrap" :title="$t('match.wardsTitle', {placed: p.wardsPlaced, killed: p.wardsKilled, control: p.controlWardsPlaced})">
            <p>{{ p.visionScore }}</p>
            <p class="text-muted">{{ p.wardsPlaced }}/{{ p.wardsKilled }}/{{ p.controlWardsPlaced }}</p>
          </td>
          <td class="px-2"><MatchItemSlots :items="p.items" :size="26"/></td>
        </tr>
        </tbody>
      </table>
    </div>
  </section>
  </div>
</template>

<script setup lang="ts">
import {BLUE_TEAM, compact, csPerMinute, kdaRatio, positionName} from "~/utils/functions/match";
import {useChampionStore} from "~/stores/ChampionStore";
import type {MatchInterface, MatchParticipantInterface} from "~/utils/interfaces/MatchInterface";

const props = defineProps<{ match: MatchInterface; highlightPuuid: string }>();

const championStore = useChampionStore();

const {t} = useI18n();
const OBJECTIVES = [
  {key: 'tower'},
  {key: 'inhibitor'},
  {key: 'dragon'},
  {key: 'baron'},
  {key: 'riftHerald'},
  {key: 'horde'},
];

const playersOf = (teamId: number) => props.match.participants.filter((p) => p.teamId === teamId);
const maxDamage = computed(() => Math.max(1, ...props.match.participants.map((p) => p.damageToChampions)));

const damageSlice = (p: MatchParticipantInterface, part: number, color: string) => ({
  width: `${(part / maxDamage.value) * 100}%`,
  backgroundColor: color,
});
const damageTitle = (p: MatchParticipantInterface) =>
    t('match.damageTitle', {physical: p.physicalDamage, magic: p.magicDamage, pure: p.trueDamage});

const nameOf = (championId: number) => championStore.catalog.find((c) => c.key === championId)?.name ?? '';
const avatarOf = (championId: number) => championStore.catalog.find((c) => c.key === championId)?.avatar ?? '';

await championStore.fetchCatalog();
</script>
