/** Calculs de statistiques d'un champion (formules du wiki officiel) : base, niveau, objets. */

export const MAX_LEVEL = 18;
export const MAX_ITEMS = 6;

/** Les statistiques de base d'un champion, telles que Data Dragon les donne (`stats` de `champion/<id>.json`). */
export interface BaseStatsInterface {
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

/** Un objet de la boutique (réduit à ce que l'écran utilise). */
export interface TheoryItemInterface {
  id: number;
  name: string;
  plaintext: string;
  description: string;
  gold: number;
  image: string;
  tags: string[];
  stats: Record<string, number>;
}

export interface ComputedStatsInterface {
  hp: number;
  mp: number;
  attackdamage: number;
  abilitypower: number;
  armor: number;
  spellblock: number;
  attackspeed: number;
  crit: number;
  movespeed: number;
  attackrange: number;
  hpregen: number;
  mpregen: number;
}

/** Part de la croissance acquise au niveau `level` : `(n-1) × (0,7025 + 0,0175 × (n-1))`. */
export const growthFactor = (level: number): number => {
  const steps = Math.min(Math.max(Math.round(level), 1), MAX_LEVEL) - 1;

  return steps * (0.7025 + 0.0175 * steps);
};

/** Une statistique de base au niveau demandé : base + croissance × facteur. */
export const statAtLevel = (base: number, perLevel: number, level: number): number => base + perLevel * growthFactor(level);

/** Somme d'une clé de `stats` sur les objets équipés. */
const sum = (items: TheoryItemInterface[], key: string): number =>
  items.reduce((total, item) => total + (item.stats[key] ?? 0), 0);

/**
 * Les statistiques totales : base du niveau + objets. La vitesse d'attaque grandit en pourcentage de la base
 * (`attackspeedperlevel` est un pourcentage), les objets ajoutent un bonus en pourcentage de la même base.
 */
export const computeStats = (base: BaseStatsInterface, level: number, items: TheoryItemInterface[]): ComputedStatsInterface => {
  const bonusAttackSpeed = base.attackspeedperlevel * growthFactor(level) / 100 + sum(items, 'PercentAttackSpeedMod');
  const flatMove = base.movespeed + sum(items, 'FlatMovementSpeedMod');

  return {
    hp: statAtLevel(base.hp, base.hpperlevel, level) + sum(items, 'FlatHPPoolMod'),
    mp: statAtLevel(base.mp, base.mpperlevel, level) + sum(items, 'FlatMPPoolMod'),
    attackdamage: statAtLevel(base.attackdamage, base.attackdamageperlevel, level) + sum(items, 'FlatPhysicalDamageMod'),
    abilitypower: sum(items, 'FlatMagicDamageMod'),
    armor: statAtLevel(base.armor, base.armorperlevel, level) + sum(items, 'FlatArmorMod'),
    spellblock: statAtLevel(base.spellblock, base.spellblockperlevel, level) + sum(items, 'FlatSpellBlockMod'),
    attackspeed: Math.min(base.attackspeed * (1 + bonusAttackSpeed), 2.5),
    crit: Math.min(base.crit + base.critperlevel * growthFactor(level) + sum(items, 'FlatCritChanceMod') * 100, 100),
    movespeed: flatMove * (1 + sum(items, 'PercentMovementSpeedMod')),
    attackrange: base.attackrange,
    hpregen: statAtLevel(base.hpregen, base.hpregenperlevel, level) + sum(items, 'FlatHPRegenMod'),
    mpregen: statAtLevel(base.mpregen, base.mpregenperlevel, level) + sum(items, 'FlatMPRegenMod'),
  };
};

/** Le coût total en or des objets équipés. */
export const totalGold = (items: TheoryItemInterface[]): number => items.reduce((total, item) => total + item.gold, 0);

const DDRAGON_LOCALES: Record<string, string> = {fr: 'fr_FR', en: 'en_US', es: 'es_ES', it: 'it_IT', de: 'de_DE'};

/** Le code de langue de Data Dragon pour une langue du site (anglais par défaut). */
export const ddragonLocale = (lang: string): string => DDRAGON_LOCALES[lang] ?? 'en_US';

interface RawItemInterface {
  name: string;
  plaintext?: string;
  description: string;
  gold: { total: number; purchasable: boolean };
  image: { full: string };
  tags?: string[];
  maps?: Record<string, boolean>;
  stats?: Record<string, number>;
  inStore?: boolean;
  requiredChampion?: string;
  hideFromAll?: boolean;
  consumed?: boolean;
}

/** Garde les objets achetables sur la Faille de l'invocateur (carte 11), sans doublon de nom, triés par prix. */
export const parseItems = (data: Record<string, RawItemInterface>): TheoryItemInterface[] => {
  const seen = new Set<string>();

  return Object.entries(data)
      .filter(([, raw]) => raw.gold.purchasable && raw.gold.total > 0 && raw.maps?.['11'] && raw.inStore !== false
          && !raw.requiredChampion && !raw.hideFromAll && !raw.consumed)
      .map(([id, raw]): TheoryItemInterface => ({
        id: Number(id),
        name: raw.name,
        plaintext: raw.plaintext ?? '',
        description: raw.description,
        gold: raw.gold.total,
        image: raw.image.full,
        tags: raw.tags ?? [],
        stats: raw.stats ?? {},
      }))
      .filter((item) => !seen.has(item.name) && seen.add(item.name))
      .sort((a, b) => a.gold - b.gold || a.name.localeCompare(b.name));
};
