/**
 * Dégâts d'un sort de champion sur un adversaire : évaluation des formules servies par l'API (`SpellDamageInterface`),
 * puis résistances et pénétrations. Module pur, testé dans `tests/spellDamage.test.ts`.
 *
 * Hors périmètre (affiché à l'utilisateur) : effets de passifs et d'objets, boucliers, réductions de dégâts spécifiques,
 * amplifications de sorts, coups multiples supposés tous touchés (`hits`), cible supposée en pleine vie sauf réglage.
 */
import {damageTakenRatio, effectiveArmor, MAX_LEVEL, type FighterStats} from './duel.ts';
import type {
  SpellDamageComponentInterface,
  SpellDamageInterface,
  SpellDamageTermInterface,
  SpellDamageType,
  SpellSlot,
  SpellStat,
} from '~/utils/interfaces/ChampionInterface';

export interface SpellDamageContext {
  /** Rang du sort, à partir de 1. */
  rank: number;
  caster: FighterStats;
  target: FighterStats;
  /** Vie de la cible en pour cent de sa vie maximale (100 = pleine vie). */
  targetHealthPercent?: number;
  /** Composantes (`id`) calculées mais non comptées dans les totaux ; par défaut, les variantes (`variantOf`). */
  excluded?: ReadonlySet<string>;
}

export interface ComponentDamage {
  id: string;
  type: SpellDamageType;
  /** Comptée dans les totaux ? */
  counted: boolean;
  /** Avant résistances. */
  raw: number;
  /** Après résistances et pénétrations. */
  dealt: number;
}

export interface SpellDamageResult {
  components: ComponentDamage[];
  raw: number;
  dealt: number;
  /** Dégâts subis en pour cent de la vie maximale de la cible. */
  percentOfTargetHealth: number;
  /** Le sort tue-t-il la cible depuis la vie réglée ? */
  kills: boolean;
}

/** Rang maximal raisonnable au niveau donné : l'ultime à 6/11/16, les autres sorts au rythme d'un point tous les deux niveaux. */
export function defaultSpellRank(slot: SpellSlot, level: number, maxRank: number): number {
  if (slot === 'passive') return 0;
  const clamped = Math.min(Math.max(Math.round(level), 1), MAX_LEVEL);
  const rank = slot === 'R' ? (clamped >= 16 ? 3 : clamped >= 11 ? 2 : clamped >= 6 ? 1 : 0) : Math.ceil(clamped / 2);
  return Math.min(Math.max(rank, slot === 'R' ? 0 : 1), maxRank);
}

function statValue(stat: SpellStat, caster: FighterStats, target: FighterStats, targetHealthPercent: number): number {
  switch (stat) {
    case 'ad': return caster.attackDamage;
    case 'bonusAd': return caster.attackDamage - caster.baseAttackDamage;
    case 'baseAd': return caster.baseAttackDamage;
    case 'ap': return caster.abilityPower;
    case 'bonusHealth': return caster.bonusHealth;
    case 'maxHealth': return caster.health;
    case 'armor': return caster.armor;
    case 'bonusArmor': return caster.bonusArmor;
    case 'magicResist': return caster.magicResist;
    case 'bonusMagicResist': return caster.bonusMagicResist;
    case 'maxMana': return caster.mana;
    case 'targetMaxHealth': return target.health;
    case 'targetCurrentHealth': return target.health * (targetHealthPercent / 100);
    case 'targetMissingHealth': return target.health * (1 - targetHealthPercent / 100);
  }
}

function termValue(term: SpellDamageTermInterface, ctx: SpellDamageContext, targetHealthPercent: number): number {
  const series = term.byLevel ?? term.values ?? [];
  const index = term.byLevel ? ctx.caster.level - 1 : ctx.rank - 1;
  const coefficient = series[Math.min(Math.max(index, 0), series.length - 1)] ?? 0;
  return term.stat === null ? coefficient : coefficient * statValue(term.stat, ctx.caster, ctx.target, targetHealthPercent);
}

/** Dégâts avant résistances d'une composante (formule × nombre de coups). */
export function componentRawDamage(component: SpellDamageComponentInterface, ctx: SpellDamageContext): number {
  const percent = ctx.targetHealthPercent ?? 100;
  const perHit = component.terms.reduce((sum, term) => sum + termValue(term, ctx, percent), 0);
  return Math.max(perHit, 0) * (component.hits ?? 1);
}

/** Dégâts après résistance : magiques par la RM et ses pénétrations, physiques par l'armure, vrais inchangés. */
export function mitigate(raw: number, type: SpellDamageType, caster: FighterStats, target: FighterStats): number {
  switch (type) {
    case 'true': return raw;
    case 'magic': return raw * damageTakenRatio(effectiveArmor(target.magicResist, caster.magicPenetrationPercent, caster.magicPenetrationFlat));
    case 'physical': return raw * damageTakenRatio(effectiveArmor(target.armor, caster.armorPenetrationPercent, caster.lethality));
  }
}

/** Dégâts d'un sort (tous ses coups) de `ctx.caster` sur `ctx.target` ; `null` si le sort n'a pas de dégâts connus. */
/** Composantes écartées par défaut : les variantes d'une autre (même frappe, autre zone). */
export function defaultExcluded(spell: SpellDamageInterface | null | undefined): Set<string> {
  return new Set((spell?.components ?? []).filter((c) => c.variantOf).map((c) => c.id));
}

export function spellDamage(spell: SpellDamageInterface | null | undefined, ctx: SpellDamageContext): SpellDamageResult | null {
  if (!spell || spell.components.length === 0) return null;
  const rank = Math.min(Math.max(Math.round(ctx.rank), 1), spell.maxRank);
  const safe = {...ctx, rank};
  const excluded = ctx.excluded ?? defaultExcluded(spell);
  const components = spell.components.map((component) => {
    const raw = componentRawDamage(component, safe);
    return {
      id: component.id, type: component.type, counted: !excluded.has(component.id), raw,
      dealt: mitigate(raw, component.type, ctx.caster, ctx.target),
    };
  });
  const counted = components.filter((c) => c.counted);
  const raw = counted.reduce((sum, c) => sum + c.raw, 0);
  const dealt = counted.reduce((sum, c) => sum + c.dealt, 0);
  const healthLeft = ctx.target.health * ((ctx.targetHealthPercent ?? 100) / 100);
  return {
    components,
    raw,
    dealt,
    percentOfTargetHealth: ctx.target.health > 0 ? (dealt / ctx.target.health) * 100 : 0,
    kills: dealt >= healthLeft,
  };
}
