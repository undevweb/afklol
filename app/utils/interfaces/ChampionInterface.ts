export type SpellSlot = 'passive' | 'Q' | 'W' | 'E' | 'R';

export type Lane = 'top' | 'jungle' | 'mid' | 'bottom' | 'support';

export interface SpellInterface {
  slot: SpellSlot;
  name: string;
  description: string;
  image: string;
  animation: string | null;
}

export interface ChromaInterface {
  id: string;
  key: number;
  name: string;
  num: number;
}

export interface SkinInterface {
  id: string;
  key: number;
  num: number;
  name: string;
  splashart: string;
  video: string | null;
  price: number | null;
  chromas: ChromaInterface[];
}

export interface ChampionInfoInterface {
  attack: number;
  defense: number;
  magic: number;
  difficulty: number;
}

/** Stats de base (Data Dragon) ; `perlevel` = gain par niveau. */
export interface ChampionStatsInterface {
  hp: number;
  hpperlevel: number;
  mp: number;
  mpperlevel: number;
  movespeed: number;
  armor: number;
  armorperlevel: number;
  spellblock: number;
  spellblockperlevel: number;
  attackrange: number;
  hpregen: number;
  hpregenperlevel: number;
  mpregen: number;
  mpregenperlevel: number;
  crit: number;
  critperlevel: number;
  attackdamage: number;
  attackdamageperlevel: number;
  attackspeed: number;
  attackspeedperlevel: number;
}

/** Une ligne du catalogue (`GET /champions`) : de quoi dessiner la barre de choix. */
export interface ChampionSummaryInterface {
  id: string;
  key: number;
  name: string;
  title: string;
  avatar: string;
  lanes: Lane[];
  free: boolean;
}

/** La fiche d'un champion (`GET /champions/:key`). */
export interface ChampionInterface extends ChampionSummaryInterface {
  priceRP: number | null;
  pricePI: number | null;
  blurb: string;
  lore: string;
  allyTips: string[];
  enemyTips: string[];
  info: ChampionInfoInterface;
  /** `null` tant que l'import des stats n'a pas eu lieu côté API. */
  stats?: ChampionStatsInterface | null;
  skins: SkinInterface[];
  spells: SpellInterface[];
}
