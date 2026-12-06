export interface MatchParticipantInterface {
  participantId: number;
  puuid: string;
  riotId: string;
  championId: number;
  championName: string;
  champLevel: number;
  teamId: number;
  position: string;
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  visionScore: number;
  wardsPlaced: number;
  wardsKilled: number;
  controlWardsPlaced: number;
  gold: number;
  items: number[];
  summoners: number[];
  perks: number[];
  primaryStyle: number;
  subStyle: number;
  damageToChampions: number;
  physicalDamage: number;
  magicDamage: number;
  trueDamage: number;
  damageTaken: number;
  damageMitigated: number;
  healing: number;
  damageToObjectives: number;
  damageToTurrets: number;
  turretKills: number;
  inhibitorKills: number;
  firstBlood: boolean;
  doubleKills: number;
  tripleKills: number;
  quadraKills: number;
  pentaKills: number;
  largestMultiKill: number;
  timeDead: number;
}

export interface MatchTeamInterface {
  teamId: number;
  win: boolean;
  kills: number;
  gold: number;
  damage: number;
  objectives: Record<string, { first: boolean; kills: number }>;
  bans: number[];
}

export interface MatchInterface {
  matchId: string;
  platform: string;
  queueId: number;
  mapId: number;
  gameMode: string;
  gameCreation: number;
  duration: number;
  version: string;
  remake: boolean;
  teams: MatchTeamInterface[];
  participants: MatchParticipantInterface[];
}

export interface MatchSummaryInterface {
  matchId: string;
  queueId: number;
  gameMode: string;
  gameCreation: number;
  duration: number;
  remake: boolean;
  version: string;
  player: MatchParticipantInterface;
  teamKills: number;
  teamDamage: number;
  players: { puuid: string; riotId: string; championId: number; championName: string; teamId: number }[];
}

export interface RiotAccountInterface {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface MatchHistoryInterface {
  account: RiotAccountInterface;
  platform: string;
  start: number;
  hasMore: boolean;
  matches: MatchSummaryInterface[];
}

export interface StaticDataInterface {
  version: string;
  summoners: Record<number, { name: string; image: string }>;
  runes: Record<number, { name: string; icon: string }>;
  items: Record<number, { name: string; gold: number }>;
}

export interface TimelinePlayerFrameInterface {
  participantId: number;
  x: number;
  y: number;
  gold: number;
  level: number;
  cs: number;
  xp?: number;
  currentGold?: number;
}

export interface TimelineFrameInterface {
  t: number;
  players: TimelinePlayerFrameInterface[];
}

export type TimelineEventType =
  | 'CHAMPION_KILL'
  | 'ELITE_MONSTER_KILL'
  | 'BUILDING_KILL'
  | 'TURRET_PLATE_DESTROYED'
  | 'WARD_PLACED'
  | 'WARD_KILL'
  | 'ITEM_PURCHASED'
  | 'ITEM_SOLD'
  | 'ITEM_DESTROYED'
  | 'ITEM_UNDO';

export interface TimelineEventInterface {
  t: number;
  type: TimelineEventType;
  x?: number;
  y?: number;
  killerId?: number;
  victimId?: number;
  assistIds?: number[];
  teamId?: number;
  monsterType?: string;
  monsterSubType?: string;
  buildingType?: string;
  towerType?: string;
  laneType?: string;
  wardType?: string;
  creatorId?: number;
  participantId?: number;
  itemId?: number;
  beforeId?: number;
  afterId?: number;
}

export interface TimelineInterface {
  matchId: string;
  frames: TimelineFrameInterface[];
  events: TimelineEventInterface[];
}

/** Un joueur déjà cherché sur le site, proposé pendant la saisie. */
export interface PlayerSuggestionInterface {
  gameName: string;
  tagLine: string;
  platform: string;
  profileIconId: number | null;
  summonerLevel: number | null;
}
