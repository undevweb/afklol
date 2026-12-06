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
  skins: SkinInterface[];
  spells: SpellInterface[];
}
