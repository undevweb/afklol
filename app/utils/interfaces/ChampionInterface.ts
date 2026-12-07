export type SpellSlot = 'passive' | 'Q' | 'W' | 'E' | 'R';

export type Lane = 'top' | 'jungle' | 'mid' | 'bottom' | 'support';

export type SpellDamageType = 'physical' | 'magic' | 'true';

/** Stat dont dépend un terme de dégâts : celles du lanceur, ou (`target…`) de la cible. */
export type SpellStat =
  | 'ad' | 'bonusAd' | 'baseAd' | 'ap' | 'bonusHealth' | 'maxHealth' | 'armor' | 'bonusArmor' | 'magicResist'
  | 'bonusMagicResist' | 'maxMana' | 'targetMaxHealth' | 'targetCurrentHealth' | 'targetMissingHealth';

/** Un terme d'une formule : `stat` null = points de dégâts fixes ; sinon proportion de la stat (0,6 = 60 %). */
export interface SpellDamageTermInterface {
  stat: SpellStat | null;
  /** Par rang du sort (longueur = `maxRank`). */
  values?: number[];
  /** Par niveau du champion (18 valeurs, niveau 1 à 18), à la place de `values`. */
  byLevel?: number[];
}

export interface SpellDamageComponentInterface {
  id: string;
  /** `id` de la composante dont celle-ci est une variante (même frappe, autre zone) : elle ne s'ajoute pas à elle. */
  variantOf?: string;
  type: SpellDamageType;
  terms: SpellDamageTermInterface[];
  /** Nombre de coups quand la formule est par coup. */
  hits?: number;
}

/** Dégâts directs d'un sort sur un champion ; `null` quand le sort n'en inflige pas ou n'est pas interprétable. */
export interface SpellDamageInterface {
  maxRank: number;
  components: SpellDamageComponentInterface[];
}

export interface SpellInterface {
  slot: SpellSlot;
  name: string;
  description: string;
  image: string;
  animation: string | null;
  damage?: SpellDamageInterface | null;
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
