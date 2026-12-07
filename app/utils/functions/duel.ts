/**
 * Duel de champions en auto-attaques : stats à un niveau donné, objets, dégâts par coup, simulation du combat.
 * Module pur (aucune dépendance Vue/Nuxt), testé dans `tests/duel.test.ts`.
 *
 * Formules vérifiées le 2026-12-07 sur le wiki officiel (pages Champion statistic, Armor, Armor penetration,
 * Attack speed, Critical strike) :
 *  - stat = base + gain × (n − 1) × (0,7025 + 0,0175 × (n − 1)) ; la vitesse d'attaque grandit en % de la vitesse de base ;
 *  - dégâts physiques × 100 / (100 + armure) ; la pénétration en % s'applique avant la létalité, qui est fixe depuis V14.1,
 *    et aucune des deux ne descend sous 0 d'armure ; vitesse d'attaque plafonnée à 2,5 ;
 *  - coup critique : 200 % des dégâts (V26.01) + les dégâts critiques bonus des objets ; chance plafonnée à 100 %.
 * Hors périmètre (affiché à l'utilisateur) : sorts, passifs de champions et d'objets, runes, portée, délai d'attaque
 * (windup), mouvement, critiques pseudo-aléatoires (on utilise l'espérance).
 */
import type {ChampionStatsInterface} from '~/utils/interfaces/ChampionInterface';
import type {ItemStatsInterface} from '~/utils/interfaces/ItemInterface';

export const MAX_LEVEL = 18;
export const MAX_ITEMS = 6;
export const ATTACK_SPEED_CAP = 2.5;
/** Dégâts d'un coup critique sans objet, en multiple des dégâts normaux. */
export const BASE_CRIT_MULTIPLIER = 2;
/** Un combat qui dépasse cette durée (s) est déclaré sans vainqueur (régénération > dégâts, par exemple). */
export const MAX_DURATION = 120;

export interface FighterStats {
  level: number;
  health: number;
  /** Régénération de vie par seconde. */
  healthRegen: number;
  attackDamage: number;
  abilityPower: number;
  attackSpeed: number;
  armor: number;
  magicResist: number;
  /** En pour cent, plafonné à 100. */
  critChance: number;
  /** Dégâts critiques bonus en pour cent (30 = coup critique à 230 %). */
  critDamage: number;
  lifeSteal: number;
  omnivamp: number;
  lethality: number;
  armorPenetrationPercent: number;
  magicPenetrationFlat: number;
  magicPenetrationPercent: number;
  /** Part de l'attaque, des PV, de l'armure et de la RM qui vient des objets (le reste est « de base »). */
  baseAttackDamage: number;
  bonusHealth: number;
  bonusArmor: number;
  bonusMagicResist: number;
  mana: number;
  moveSpeed: number;
  attackRange: number;
  abilityHaste: number;
}

/** Facteur de croissance : `(n − 1) × (0,7025 + 0,0175 × (n − 1))`. */
export function growthFactor(level: number): number {
  const n = Math.min(Math.max(Math.round(level), 1), MAX_LEVEL) - 1;
  return n * (0.7025 + 0.0175 * n);
}

/** Somme des stats de plusieurs objets. */
export function sumItemStats(items: readonly ItemStatsInterface[]): Required<ItemStatsInterface> {
  const total: Required<ItemStatsInterface> = {
    attackDamage: 0, abilityPower: 0, health: 0, mana: 0, armor: 0, magicResist: 0, attackSpeed: 0, critChance: 0,
    critDamage: 0, lifeSteal: 0, omnivamp: 0, abilityHaste: 0, lethality: 0, armorPenetrationPercent: 0,
    magicPenetrationFlat: 0, magicPenetrationPercent: 0, moveSpeedFlat: 0, moveSpeedPercent: 0, baseHealthRegen: 0,
    baseManaRegen: 0, tenacity: 0, healShieldPower: 0, goldPer10: 0, adaptiveForce: 0,
  };
  for (const item of items) {
    for (const key of Object.keys(total) as (keyof ItemStatsInterface)[]) {
      total[key] += item[key] ?? 0;
    }
  }
  return total;
}

/** Stats d'un champion au niveau `level` avec ces objets. */
export function computeStats(base: ChampionStatsInterface, level: number, items: readonly ItemStatsInterface[] = []): FighterStats {
  const g = growthFactor(level);
  const bonus = sumItemStats(items);
  const baseRegen = base.hpregen + base.hpregenperlevel * g;
  const baseAttackSpeed = base.attackspeed;

  return {
    level: Math.min(Math.max(Math.round(level), 1), MAX_LEVEL),
    health: base.hp + base.hpperlevel * g + bonus.health,
    healthRegen: (baseRegen * (1 + bonus.baseHealthRegen / 100)) / 5,
    attackDamage: base.attackdamage + base.attackdamageperlevel * g + bonus.attackDamage,
    abilityPower: bonus.abilityPower,
    attackSpeed: Math.min(ATTACK_SPEED_CAP, baseAttackSpeed * (1 + (base.attackspeedperlevel * g + bonus.attackSpeed) / 100)),
    armor: base.armor + base.armorperlevel * g + bonus.armor,
    magicResist: base.spellblock + base.spellblockperlevel * g + bonus.magicResist,
    critChance: Math.min(100, Math.max(0, base.crit + base.critperlevel * g + bonus.critChance)),
    critDamage: bonus.critDamage,
    lifeSteal: bonus.lifeSteal,
    omnivamp: bonus.omnivamp,
    lethality: bonus.lethality,
    armorPenetrationPercent: Math.min(100, bonus.armorPenetrationPercent),
    magicPenetrationFlat: bonus.magicPenetrationFlat,
    magicPenetrationPercent: Math.min(100, bonus.magicPenetrationPercent),
    baseAttackDamage: base.attackdamage + base.attackdamageperlevel * g,
    bonusHealth: bonus.health,
    bonusArmor: bonus.armor,
    bonusMagicResist: bonus.magicResist,
    mana: base.mp + base.mpperlevel * g + bonus.mana,
    moveSpeed: (base.movespeed + bonus.moveSpeedFlat) * (1 + bonus.moveSpeedPercent / 100),
    attackRange: base.attackrange,
    abilityHaste: bonus.abilityHaste,
  };
}

/** Armure prise en compte : pénétration en %, puis létalité ; sans effet sur une armure ≤ 0, jamais sous 0. */
export function effectiveArmor(armor: number, penetrationPercent = 0, lethality = 0): number {
  if (armor <= 0) return armor;
  return Math.max(0, armor * (1 - penetrationPercent / 100) - lethality);
}

/** Part des dégâts physiques qui passe : 100 / (100 + armure), et 2 − 100 / (100 − armure) sous 0. */
export function damageTakenRatio(armor: number): number {
  return armor >= 0 ? 100 / (100 + armor) : 2 - 100 / (100 - armor);
}

export interface HitDamage {
  /** Un coup sans critique, après armure. */
  normal: number;
  /** Un coup critique, après armure. */
  crit: number;
  /** Espérance d'un coup, critiques compris. */
  average: number;
}

/** Dégâts d'une auto-attaque de `attacker` sur `defender`. */
export function autoAttackDamage(attacker: FighterStats, defender: FighterStats): HitDamage {
  const armor = effectiveArmor(defender.armor, attacker.armorPenetrationPercent, attacker.lethality);
  const normal = attacker.attackDamage * damageTakenRatio(armor);
  const critMultiplier = BASE_CRIT_MULTIPLIER + attacker.critDamage / 100;
  const chance = attacker.critChance / 100;
  return {normal, crit: normal * critMultiplier, average: normal * (1 + chance * (critMultiplier - 1))};
}

export interface SideSummary {
  hit: HitDamage;
  /** Dégâts par seconde (espérance). */
  dps: number;
  /** Temps (s) pour tuer l'autre à pleine vie, sans régénération ni vol de vie ; `Infinity` si aucun dégât. */
  timeToKill: number;
  /** Nombre de coups moyens nécessaires (arrondi au supérieur). */
  hitsToKill: number;
}

export function summarizeSide(attacker: FighterStats, defender: FighterStats): SideSummary {
  const hit = autoAttackDamage(attacker, defender);
  const dps = hit.average * attacker.attackSpeed;
  const hitsToKill = hit.average > 0 ? Math.ceil(defender.health / hit.average) : Infinity;
  const timeToKill = hit.average > 0 ? Math.max(hitsToKill - 1, 0) / attacker.attackSpeed : Infinity;
  return {hit, dps, timeToKill, hitsToKill};
}

export interface DuelPoint {
  time: number;
  a: number;
  b: number;
}

export type DuelWinner = 'a' | 'b' | 'draw' | 'none';

export interface DuelResult {
  winner: DuelWinner;
  /** Instant (s) de la fin du combat. */
  duration: number;
  /** Vie restante des deux camps à la fin (0 pour le perdant). */
  healthA: number;
  healthB: number;
  hitsA: number;
  hitsB: number;
  /** Vie au fil du temps, un point par coup. */
  timeline: DuelPoint[];
  a: SideSummary;
  b: SideSummary;
}

/**
 * Combat à l'espérance : chacun frappe à sa cadence (premier coup à t = 0, en même temps), coups moyens (critiques
 * lissés), vol de vie et omnivampirisme sur les dégâts infligés, régénération entre les coups. Les coups simultanés
 * sont résolus ensemble : deux morts au même instant donnent un match nul.
 */
export function simulateDuel(a: FighterStats, b: FighterStats): DuelResult {
  const sideA = summarizeSide(a, b);
  const sideB = summarizeSide(b, a);
  let hpA = a.health;
  let hpB = b.health;
  let nextA = 0;
  let nextB = 0;
  let now = 0;
  let hitsA = 0;
  let hitsB = 0;
  const timeline: DuelPoint[] = [{time: 0, a: hpA, b: hpB}];
  const epsilon = 1e-9;

  const hasDamage = sideA.hit.average > 0 || sideB.hit.average > 0;
  while (hasDamage) {
    const time = Math.min(nextA, nextB);
    if (time > MAX_DURATION) return finish('none', now);

    const dt = time - now;
    hpA = Math.min(a.health, hpA + a.healthRegen * dt);
    hpB = Math.min(b.health, hpB + b.healthRegen * dt);
    now = time;

    const aHits = nextA <= time + epsilon;
    const bHits = nextB <= time + epsilon;
    const dealtByA = aHits ? sideA.hit.average : 0;
    const dealtByB = bHits ? sideB.hit.average : 0;
    if (aHits) {
      hitsA++;
      nextA += 1 / a.attackSpeed;
    }
    if (bHits) {
      hitsB++;
      nextB += 1 / b.attackSpeed;
    }
    hpB -= dealtByA;
    hpA -= dealtByB;
    // Le soin d'un coup ne sauve pas un mort : on ne soigne que ceux qui sont encore debout après les coups.
    if (hpA > 0) hpA = Math.min(a.health, hpA + dealtByA * (a.lifeSteal + a.omnivamp) / 100);
    if (hpB > 0) hpB = Math.min(b.health, hpB + dealtByB * (b.lifeSteal + b.omnivamp) / 100);
    timeline.push({time, a: Math.max(hpA, 0), b: Math.max(hpB, 0)});

    if (hpA <= 0 || hpB <= 0) {
      return finish(hpA <= 0 && hpB <= 0 ? 'draw' : hpB <= 0 ? 'a' : 'b', time);
    }
  }
  return finish('none', 0);

  function finish(winner: DuelWinner, duration: number): DuelResult {
    return {
      winner, duration, healthA: Math.max(hpA, 0), healthB: Math.max(hpB, 0), hitsA, hitsB, timeline, a: sideA, b: sideB,
    };
  }
}
