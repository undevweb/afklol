/** Stats chiffrées d'un objet (`GET /items`) ; les pourcentages sont en pour cent (`25` = 25 %). Clé absente = 0. */
export interface ItemStatsInterface {
  attackDamage?: number;
  abilityPower?: number;
  health?: number;
  mana?: number;
  armor?: number;
  magicResist?: number;
  attackSpeed?: number;
  critChance?: number;
  critDamage?: number;
  lifeSteal?: number;
  omnivamp?: number;
  abilityHaste?: number;
  lethality?: number;
  armorPenetrationPercent?: number;
  magicPenetrationFlat?: number;
  magicPenetrationPercent?: number;
  moveSpeedFlat?: number;
  moveSpeedPercent?: number;
  baseHealthRegen?: number;
  baseManaRegen?: number;
  tenacity?: number;
  healShieldPower?: number;
  goldPer10?: number;
  adaptiveForce?: number;
}

/** Un objet de la Faille de l'invocateur. */
export interface ItemInterface {
  id: string;
  /** Identifiant Riot (`3031`). */
  key: number;
  name: string;
  plaintext?: string;
  description?: string;
  image: string;
  gold: {base: number; total: number; sell: number};
  purchasable: boolean;
  tags: string[];
  from: number[];
  into: number[];
  stats: ItemStatsInterface;
  requiredChampion?: string | null;
}
