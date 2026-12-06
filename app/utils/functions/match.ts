import type {
  MatchParticipantInterface,
  TimelineEventInterface,
  TimelineFrameInterface,
} from "~/utils/interfaces/MatchInterface";

const DDRAGON = 'https://ddragon.leagueoflegends.com';

export const BLUE_TEAM = 100;
export const RED_TEAM = 200;

const QUEUES: Record<number, string> = {
  0: 'Personnalisée',
  400: 'Normale (draft)',
  420: 'Classée solo/duo',
  430: 'Normale (aveugle)',
  440: 'Classée flex',
  450: 'ARAM',
  480: 'Swiftplay',
  490: 'Partie rapide',
  700: 'Clash',
  720: 'ARAM Clash',
  830: 'Coop vs IA (intro)',
  840: 'Coop vs IA (débutant)',
  850: 'Coop vs IA (intermédiaire)',
  900: 'ARURF',
  1020: 'Un pour tous',
  1300: 'Nexus Blitz',
  1400: 'Grimoire ultime',
  1700: 'Arena',
  1710: 'Arena',
  1900: 'URF',
};

export const queueName = (queueId: number, gameMode: string): string => QUEUES[queueId] ?? gameMode;

const POSITIONS: Record<string, string> = {
  TOP: 'Top', JUNGLE: 'Jungle', MIDDLE: 'Mid', BOTTOM: 'ADC', UTILITY: 'Support',
};

export const positionName = (position: string): string => POSITIONS[position] ?? '';

/** « 12:05 » pour des secondes. */
export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));

  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

export const kdaRatio = (p: Pick<MatchParticipantInterface, 'kills' | 'deaths' | 'assists'>): string =>
    p.deaths === 0 ? 'Parfait' : ((p.kills + p.assists) / p.deaths).toFixed(2);

export const csPerMinute = (cs: number, durationSeconds: number): string =>
    durationSeconds > 0 ? (cs / (durationSeconds / 60)).toFixed(1) : '0.0';

export const compact = (value: number): string =>
    value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);

export function timeAgo(timestamp: number, now = Date.now()): string {
  const minutes = Math.floor((now - timestamp) / 60000);

  if (minutes < 60) return `il y a ${Math.max(1, minutes)} min`;
  if (minutes < 60 * 24) return `il y a ${Math.floor(minutes / 60)} h`;
  if (minutes < 60 * 24 * 30) return `il y a ${Math.floor(minutes / 60 / 24)} j`;

  return new Date(timestamp).toLocaleDateString('fr-FR');
}

/** Data Dragon nomme « Fiddlesticks » ce que Match-V5 écrit « FiddleSticks ». */
const ddragonChampionName = (name: string): string => name === 'FiddleSticks' ? 'Fiddlesticks' : name;

export const championIcon = (version: string, championName: string): string =>
    version ? `${DDRAGON}/cdn/${version}/img/champion/${ddragonChampionName(championName)}.png` : '';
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

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  kills: 'Kills', objectives: 'Objectifs', buildings: 'Tourelles', wards: 'Balises',
};

export function eventCategory(event: TimelineEventInterface): EventCategory {
  switch (event.type) {
    case 'CHAMPION_KILL': return 'kills';
    case 'ELITE_MONSTER_KILL': return 'objectives';
    case 'BUILDING_KILL':
    case 'TURRET_PLATE_DESTROYED': return 'buildings';
    default: return 'wards';
  }
}

const MONSTERS: Record<string, string> = {
  AIR_DRAGON: 'Dragon des nuages', FIRE_DRAGON: 'Dragon infernal', EARTH_DRAGON: 'Dragon des montagnes',
  WATER_DRAGON: 'Dragon des océans', HEXTECH_DRAGON: 'Dragon hextech', CHEMTECH_DRAGON: 'Dragon chimtech',
  ELDER_DRAGON: 'Dragon ancestral', BARON_NASHOR: 'Baron Nashor', RIFTHERALD: 'Héraut de la Faille',
  HORDE: 'Larves du Néant', ATAKHAN: 'Atakhan',
};

const LANES: Record<string, string> = {TOP_LANE: 'haute', MID_LANE: 'centrale', BOT_LANE: 'basse'};

/** Une phrase pour l'évènement ; `nameOf` donne le nom d'un joueur d'après son participantId. */
export function describeEvent(event: TimelineEventInterface, nameOf: (id?: number) => string): string {
  switch (event.type) {
    case 'CHAMPION_KILL':
      return `${nameOf(event.killerId)} élimine ${nameOf(event.victimId)}`;
    case 'ELITE_MONSTER_KILL':
      return `${MONSTERS[event.monsterSubType ?? ''] ?? MONSTERS[event.monsterType ?? ''] ?? 'Monstre épique'} pris par ${nameOf(event.killerId)}`;
    case 'BUILDING_KILL': {
      const lane = LANES[event.laneType ?? ''];
      const what = event.buildingType === 'INHIBITOR_BUILDING' ? 'Inhibiteur' : 'Tourelle';

      return `${what}${lane ? ` ${lane}` : ''} détruite${event.killerId ? ` par ${nameOf(event.killerId)}` : ''}`;
    }
    case 'TURRET_PLATE_DESTROYED':
      return `Bouclier de tourelle${LANES[event.laneType ?? ''] ? ` ${LANES[event.laneType ?? '']}` : ''} (${nameOf(event.killerId)})`;
    case 'WARD_PLACED':
      return `${nameOf(event.creatorId)} pose une balise`;
    default:
      return `${nameOf(event.killerId)} détruit une balise`;
  }
}
