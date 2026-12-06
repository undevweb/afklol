import type {
  MatchParticipantInterface,
  TimelineEventInterface,
  TimelineFrameInterface,
} from "~/utils/interfaces/MatchInterface";

const DDRAGON = 'https://ddragon.leagueoflegends.com';

export const BLUE_TEAM = 100;
export const RED_TEAM = 200;

/** Traduction d'une clé de langue (`useI18n().t`) : les fonctions de ce fichier restent pures et testables. */
export type Translate = (key: string, params?: Record<string, unknown>) => string;

/** Files de jeu connues ; leur nom est dans les fichiers de langue (`match.queues.q<id>`). */
const QUEUES = new Set([0, 400, 420, 430, 440, 450, 480, 490, 700, 720, 830, 840, 850, 900, 1020, 1300, 1400, 1700, 1710, 1900]);

export const queueName = (queueId: number, gameMode: string, t: Translate): string =>
    QUEUES.has(queueId) ? t(`match.queues.q${queueId}`) : gameMode;

const POSITIONS = new Set(['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']);

export const positionName = (position: string, t: Translate): string =>
    POSITIONS.has(position) ? t(`match.positions.${position}`) : '';

/** « 12:05 » pour des secondes. */
export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));

  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

export const kdaRatio = (p: Pick<MatchParticipantInterface, 'kills' | 'deaths' | 'assists'>, t: Translate): string =>
    p.deaths === 0 ? t('match.perfect') : ((p.kills + p.assists) / p.deaths).toFixed(2);

export const csPerMinute = (cs: number, durationSeconds: number): string =>
    durationSeconds > 0 ? (cs / (durationSeconds / 60)).toFixed(1) : '0.0';

export const compact = (value: number): string =>
    value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);

export function timeAgo(timestamp: number, t: Translate, locale: string, now = Date.now()): string {
  const minutes = Math.floor((now - timestamp) / 60000);

  if (minutes < 60) return t('match.ago.minutes', {n: Math.max(1, minutes)});
  if (minutes < 60 * 24) return t('match.ago.hours', {n: Math.floor(minutes / 60)});
  if (minutes < 60 * 24 * 30) return t('match.ago.days', {n: Math.floor(minutes / 60 / 24)});

  return new Date(timestamp).toLocaleDateString(locale);
}

/** Data Dragon nomme « Fiddlesticks » ce que Match-V5 écrit « FiddleSticks ». */
const ddragonChampionName = (name: string): string => name === 'FiddleSticks' ? 'Fiddlesticks' : name;

export const championIcon = (version: string, championName: string): string =>
    version ? `${DDRAGON}/cdn/${version}/img/champion/${ddragonChampionName(championName)}.png` : '';
export const profileIcon = (version: string, iconId: number | null): string =>
    version && iconId !== null ? `${DDRAGON}/cdn/${version}/img/profileicon/${iconId}.png` : '';
export const itemIcon = (version: string, itemId: number): string =>
    version && itemId ? `${DDRAGON}/cdn/${version}/img/item/${itemId}.png` : '';
export const spellIcon = (version: string, image: string): string =>
    version && image ? `${DDRAGON}/cdn/${version}/img/spell/${image}` : '';
export const runeIcon = (icon: string): string => icon ? `${DDRAGON}/cdn/img/${icon}` : '';
export const mapImage = (version: string, mapId: number): string =>
    version ? `${DDRAGON}/cdn/${version}/img/map/map${mapId}.png` : '';

/** Les cartes dont la timeline se dessine : taille de la carte en unités de jeu (coordonnées de 0 à `size`). */
const MAPS: Record<number, number> = {11: 14820, 12: 12576};

export const mapSize = (mapId: number): number | null => MAPS[mapId] ?? null;

/** Position en % sur l'image de la carte ; l'axe y du jeu monte, celui de l'image descend. */
export const toMapPercent = (x: number, y: number, size: number): { left: number; top: number } => ({
  left: Math.min(100, Math.max(0, (x / size) * 100)),
  top: Math.min(100, Math.max(0, (1 - y / size) * 100)),
});

/**
 * La position d'un joueur à l'instant `t` (ms), interpolée entre les deux images (une par minute) qui l'encadrent.
 * Null si le joueur n'a aucune position connue.
 */
export function positionAt(
    frames: TimelineFrameInterface[],
    participantId: number,
    t: number,
): { x: number; y: number } | null {
  const at = (frame: TimelineFrameInterface | undefined) => frame?.players.find((p) => p.participantId === participantId);
  let index = frames.findIndex((frame) => frame.t > t) - 1;

  if (index === -2) index = frames.length - 1; // après la dernière image
  if (index < 0) index = 0;

  const from = at(frames[index]);
  const to = at(frames[index + 1]);

  if (!from) return to ? {x: to.x, y: to.y} : null;
  if (!to || frames[index + 1].t <= frames[index].t) return {x: from.x, y: from.y};

  const ratio = Math.min(1, Math.max(0, (t - frames[index].t) / (frames[index + 1].t - frames[index].t)));

  return {x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio};
}

export type EventCategory = 'kills' | 'objectives' | 'buildings' | 'wards';

/** Les catégories dans l'ordre d'affichage ; leur libellé est `match.categories.<catégorie>`. */
export const EVENT_CATEGORIES: EventCategory[] = ['kills', 'objectives', 'buildings', 'wards'];

export function eventCategory(event: TimelineEventInterface): EventCategory {
  switch (event.type) {
    case 'CHAMPION_KILL': return 'kills';
    case 'ELITE_MONSTER_KILL': return 'objectives';
    case 'BUILDING_KILL':
    case 'TURRET_PLATE_DESTROYED': return 'buildings';
    default: return 'wards';
  }
}

const MONSTERS = new Set([
  'AIR_DRAGON', 'FIRE_DRAGON', 'EARTH_DRAGON', 'WATER_DRAGON', 'HEXTECH_DRAGON', 'CHEMTECH_DRAGON', 'ELDER_DRAGON',
  'BARON_NASHOR', 'RIFTHERALD', 'HORDE', 'ATAKHAN',
]);

const LANES = new Set(['TOP_LANE', 'MID_LANE', 'BOT_LANE']);

/** Une phrase pour l'évènement ; `nameOf` donne le nom d'un joueur d'après son participantId. */
export function describeEvent(event: TimelineEventInterface, nameOf: (id?: number) => string, t: Translate): string {
  const lane = LANES.has(event.laneType ?? '') ? t(`match.lanes.${event.laneType}`) : '';

  switch (event.type) {
    case 'CHAMPION_KILL':
      return t('match.events.kill', {killer: nameOf(event.killerId), victim: nameOf(event.victimId)});
    case 'ELITE_MONSTER_KILL': {
      const kind = [event.monsterSubType, event.monsterType].find((candidate) => candidate && MONSTERS.has(candidate));

      return t('match.events.monster', {
        monster: kind ? t(`match.monsters.${kind}`) : t('match.monsters.default'),
        killer: nameOf(event.killerId),
      });
    }
    case 'BUILDING_KILL': {
      const key = event.buildingType === 'INHIBITOR_BUILDING' ? 'inhibitor' : 'turret';
      const what = lane ? t(`match.events.${key}Lane`, {lane}) : t(`match.events.${key}`);

      return what + (event.killerId ? t('match.events.by', {killer: nameOf(event.killerId)}) : '');
    }
    case 'TURRET_PLATE_DESTROYED':
      return lane
          ? t('match.events.plateLane', {lane, killer: nameOf(event.killerId)})
          : t('match.events.plate', {killer: nameOf(event.killerId)});
    case 'WARD_PLACED':
      return t('match.events.wardPlaced', {name: nameOf(event.creatorId)});
    default:
      return t('match.events.wardKilled', {name: nameOf(event.killerId)});
  }
}

// ---------------------------------------------------------------------------------------------------------------
// État de la partie à un instant donné (tableau « mode spectateur » et graphique d'écart)
// ---------------------------------------------------------------------------------------------------------------

/** Consommables et balises de contrôle : pas affichés (Match-V5 n'en donne pas toujours la consommation). */
const HIDDEN_ITEMS = new Set([2003, 2010, 2031, 2033, 2055, 2138, 2139, 2140]);
const TRINKETS = new Set([3330, 3340, 3363, 3364]);

export const isMapEvent = (event: TimelineEventInterface): boolean => !event.type.startsWith('ITEM_');

/**
 * Les objets d'un joueur à l'instant `t`, reconstitués des achats, ventes, consommations et annulations (6 objets
 * puis le trinket en dernière case, 0 = vide). Approximatif : Match-V5 ne trace pas tout (améliorations de bottes,
 * objets de quête, empilements de balises).
 * `events` : les évènements d'objets de ce joueur seulement, triés par date.
 */
export function inventoryAt(events: TimelineEventInterface[], t: number): number[] {
  const bag: number[] = [];
  const remove = (id?: number) => {
    const index = id ? bag.indexOf(id) : -1;
    if (index >= 0) bag.splice(index, 1);
  };

  for (const event of events) {
    if (event.t > t) break;

    if (event.type === 'ITEM_PURCHASED' && event.itemId) bag.push(event.itemId);
    else if ((event.type === 'ITEM_SOLD' || event.type === 'ITEM_DESTROYED')) remove(event.itemId);
    else if (event.type === 'ITEM_UNDO') {
      remove(event.beforeId);
      if (event.afterId) bag.push(event.afterId);
    }
  }

  const shown = bag.filter((id) => !HIDDEN_ITEMS.has(id));
  const trinket = shown.filter((id) => TRINKETS.has(id)).at(-1) ?? 0;
  const items = shown.filter((id) => !TRINKETS.has(id)).slice(-6);

  return [...items, ...Array(6 - items.length).fill(0), trinket];
}

export interface PlayerStatsAt {
  gold: number;
  cs: number;
  xp: number;
  level: number;
}

/** L'or, les sbires et l'expérience à l'instant `t` : interpolés entre deux images ; le niveau est celui de la dernière. */
export function statsAt(frames: TimelineFrameInterface[], participantId: number, t: number): PlayerStatsAt {
  const next = frames.findIndex((frame) => frame.t > t);
  const last = next === -1 ? frames.length - 1 : Math.max(0, next - 1);
  const from = frames[last]?.players.find((p) => p.participantId === participantId);
  const to = frames[last + 1]?.players.find((p) => p.participantId === participantId);

  if (!from) return {gold: 0, cs: 0, xp: 0, level: 1};
  if (!to || frames[last + 1].t <= frames[last].t) {
    return {gold: from.gold, cs: from.cs, xp: from.xp ?? 0, level: from.level};
  }

  const ratio = Math.min(1, Math.max(0, (t - frames[last].t) / (frames[last + 1].t - frames[last].t)));
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * ratio);

  return {gold: lerp(from.gold, to.gold), cs: lerp(from.cs, to.cs), xp: lerp(from.xp ?? 0, to.xp ?? 0), level: from.level};
}

/** Kills, morts et assistances d'un joueur jusqu'à l'instant `t`. */
export function scoreAt(events: TimelineEventInterface[], participantId: number, t: number) {
  const score = {kills: 0, deaths: 0, assists: 0};

  for (const event of events) {
    if (event.t > t) break;
    if (event.type !== 'CHAMPION_KILL') continue;

    if (event.killerId === participantId) score.kills++;
    if (event.victimId === participantId) score.deaths++;
    if (event.assistIds?.includes(participantId)) score.assists++;
  }

  return score;
}

/** L'écart (équipe bleue − équipe rouge) pour chaque image : or ou expérience cumulés. */
export function teamDifference(
    frames: TimelineFrameInterface[],
    teamOf: (participantId: number) => number,
    metric: 'gold' | 'xp',
): { t: number; diff: number }[] {
  return frames.map((frame) => ({
    t: frame.t,
    diff: frame.players.reduce((sum, p) => {
      const value = metric === 'gold' ? p.gold : (p.xp ?? 0);

      return sum + (teamOf(p.participantId) === BLUE_TEAM ? value : -value);
    }, 0),
  }));
}

/** L'écart interpolé à l'instant `t`. */
export function differenceAt(series: { t: number; diff: number }[], t: number): number {
  if (series.length === 0) return 0;

  const next = series.findIndex((point) => point.t > t);

  if (next === -1) return series[series.length - 1].diff;
  if (next === 0) return series[0].diff;

  const a = series[next - 1];
  const b = series[next];

  return a.diff + ((b.diff - a.diff) * (t - a.t)) / (b.t - a.t);
}
