<template>
  <div class="space-y-6">
  <section v-for="team in match.teams" :key="team.teamId" class="rounded-md border border-default overflow-hidden">
    <header
        :class="[
          'flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 text-sm',
          match.remake ? 'bg-neutral-500/20' : team.win ? 'bg-blue-500/20' : 'bg-red-500/20',
        ]"
    >
      <h3 class="font-bold">
        {{ match.remake ? 'Recréation' : team.win ? 'Victoire' : 'Défaite' }}
        <span class="font-normal text-muted">· équipe {{ team.teamId === BLUE_TEAM ? 'bleue' : 'rouge' }}</span>
      </h3>
      <span>{{ team.kills }} kills</span>
      <span>{{ compact(team.gold) }} or</span>
      <span class="text-muted">Dégâts {{ compact(team.damage) }}</span>
      <ul class="flex flex-wrap gap-x-3 text-xs text-muted">
        <li v-for="objective in OBJECTIVES" :key="objective.key" :title="objective.label">
          {{ objective.label }} {{ team.objectives[objective.key]?.kills ?? 0 }}
        </li>
      </ul>
      <ul v-if="team.bans.length" class="flex gap-1 ml-auto items-center">
        <li class="text-xs text-muted mr-1">Bans</li>
        <li v-for="(ban, index) in team.bans" :key="index">
          <UAvatar :src="avatarOf(ban)" :alt="nameOf(ban)" size="2xs" :title="nameOf(ban)"/>
        </li>
      </ul>
    </header>

    <div class="overflow-x-auto">
      <table class="w-full text-sm min-w-[56rem]">
        <thead class="text-xs text-muted">
        <tr class="text-left">
          <th class="px-3 py-1.5 font-normal">Joueur</th>
          <th class="px-2 font-normal">KDA</th>
          <th class="px-2 font-normal">Dégâts</th>
          <th class="px-2 font-normal">Subis / soin</th>
          <th class="px-2 font-normal">Or</th>
          <th class="px-2 font-normal">CS</th>
          <th class="px-2 font-normal">Vision</th>
          <th class="px-2 font-normal">Objets</th>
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
                <span class="text-xs text-muted">{{ positionName(p.position) || p.championName }}</span>
              </div>
            </div>
          </td>
          <td class="px-2 whitespace-nowrap">
            <p class="font-semibold">{{ p.kills }}/<span class="text-red-500">{{ p.deaths }}</span>/{{ p.assists }}</p>
            <p class="text-xs text-muted">{{ kdaRatio(p) }}
              <span v-if="p.largestMultiKill >= 2" class="text-warning">· {{ MULTI[p.largestMultiKill] ?? 'Penta' }}</span>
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
            <p class="text-muted">{{ compact(p.healing) }} soin</p>
          </td>
          <td class="px-2 text-xs whitespace-nowrap">{{ compact(p.gold) }}</td>
          <td class="px-2 text-xs whitespace-nowrap">
            <p>{{ p.cs }}</p>
            <p class="text-muted">{{ csPerMinute(p.cs, match.duration) }}/min</p>
          </td>
          <td class="px-2 text-xs whitespace-nowrap" :title="`${p.wardsPlaced} posées, ${p.wardsKilled} détruites, ${p.controlWardsPlaced} de contrôle`">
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

const MULTI: Record<number, string> = {2: 'Double', 3: 'Triple', 4: 'Quadra'};
const OBJECTIVES = [
  {key: 'tower', label: 'Tourelles'},
  {key: 'inhibitor', label: 'Inhib.'},
  {key: 'dragon', label: 'Dragons'},
  {key: 'baron', label: 'Barons'},
  {key: 'riftHerald', label: 'Hérauts'},
  {key: 'horde', label: 'Larves'},
];

const playersOf = (teamId: number) => props.match.participants.filter((p) => p.teamId === teamId);
const maxDamage = computed(() => Math.max(1, ...props.match.participants.map((p) => p.damageToChampions)));

const damageSlice = (p: MatchParticipantInterface, part: number, color: string) => ({
  width: `${(part / maxDamage.value) * 100}%`,
  backgroundColor: color,
});
const damageTitle = (p: MatchParticipantInterface) =>
    `Physiques ${p.physicalDamage} · Magiques ${p.magicDamage} · Bruts ${p.trueDamage}`;

const nameOf = (championId: number) => championStore.catalog.find((c) => c.key === championId)?.name ?? '';
const avatarOf = (championId: number) => championStore.catalog.find((c) => c.key === championId)?.avatar ?? '';

await championStore.fetchCatalog();
</script>
