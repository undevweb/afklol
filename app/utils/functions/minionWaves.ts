/**
 * Vagues de sbires de la Faille de l'invocateur : calendrier, composition et or.
 * Module pur (aucune dépendance Vue/Nuxt), testé dans `tests/minionWaves.test.ts`.
 *
 * Valeurs relevées le 2026-12-06 sur le wiki officiel (wiki.leagueoflegends.com : Minion, Melee minion,
 * Caster minion, Siege minion, Super minion), état « V26.01 » et suivants :
 *  - vagues toutes les 30 s dès 0:30 ; toutes les 25 s dès 14:00 ; toutes les 20 s dès 29:50 (vague 66) ;
 *  - amélioration (« upgrade ») toutes les 90 s dès 0:30, quel que soit le sbire ;
 *  - mêlée : 3 par vague (2 quand un canon est dans la vague, après 14:00) ; distance : 3 (2 après 30:00) ;
 *  - canon : 1ʳᵉ vague à 1:30 puis 1 vague sur 3 ; 1 sur 2 à partir de la vague 27 ; chaque vague dès la vague 55 (25:15) ;
 *  - super sbire : à l'avant de la vague, remplace le canon tant que l'inhibiteur ennemi de la voie est tombé (1 par vague,
 *    2 si les trois sont tombés) ; l'inhibiteur renaît après 5 min et les super sbires s'arrêtent 2 vagues avant (≈ 8 vagues
 *    à 30 s, pages Super minion et Inhibitor du wiki) ;
 *  - or : mêlée 20, distance 14 (fixes), canon et super sbire 50 + 1 par amélioration.
 * Le tableau « Wave Gold Value » du wiki (118,66 / 115 / 121,5 / 148 / 137 or par vague moyenne) sert de test de recoupement.
 */

export type MinionKind = 'super' | 'melee' | 'siege' | 'caster';

/** Ordre d'apparition dans une vague (le premier sort en premier). */
export const MINION_KINDS: readonly MinionKind[] = ['super', 'melee', 'siege', 'caster'];

export const MELEE_GOLD = 20;
export const CASTER_GOLD = 14;
export const SIEGE_BASE_GOLD = 50;
export const SIEGE_GOLD_PER_UPGRADE = 1;

/** Secondes entre deux améliorations, et instant de la première. */
export const UPGRADE_INTERVAL = 90;
export const FIRST_WAVE_TIME = 30;

/** Dernière vague à 30 s d'intervalle (14:00) et dernière à 25 s (29:50). */
const LAST_WAVE_30S = 28;
const LAST_WAVE_25S = 66;
const TIME_AT_WAVE_28 = 840;
const TIME_AT_WAVE_66 = 1790;
/** Durée avant la renaissance d'un inhibiteur, et nombre de vagues sans super sbire juste avant. */
export const INHIBITOR_RESPAWN = 300;
const SUPER_STOP_WAVES = 2;
/** 14:00 et 30:00 : seuils de composition (moins de mêlée avec un canon, moins de distance). */
const MELEE_CUT_TIME = 840;
const CASTER_CUT_TIME = 1800;

export interface SuperMinionOptions {
  /** 0 = aucun, 1 = un inhibiteur tombé, 2 = les trois inhibiteurs tombés. */
  count: 0 | 1 | 2;
  /** Instant (s) où l'inhibiteur tombe : les super sbires sortent à partir de la vague suivante, pendant 5 min moins 2 vagues. */
  fromSeconds: number;
}

export interface WaveOptions {
  /** Dernier instant (s) dont on garde les vagues. */
  endSeconds: number;
  supers?: SuperMinionOptions;
}

export interface Minion {
  /** Clé stable `<vague>-<rang>` : sert à retenir les sbires manqués. */
  key: string;
  kind: MinionKind;
  gold: number;
}

export interface Wave {
  number: number;
  /** Instant d'apparition, en secondes. */
  time: number;
  upgrades: number;
  minions: Minion[];
}

/** Instant (s) d'apparition de la vague `number` (à partir de 1). */
export function waveSpawnTime(number: number): number {
  if (number <= LAST_WAVE_30S) return FIRST_WAVE_TIME * number;
  if (number <= LAST_WAVE_25S) return TIME_AT_WAVE_28 + 25 * (number - LAST_WAVE_30S);
  return TIME_AT_WAVE_66 + 20 * (number - LAST_WAVE_25S);
}

/** Nombre d'améliorations déjà appliquées aux sbires qui apparaissent à l'instant `seconds`. */
export function upgradesAt(seconds: number): number {
  return Math.max(0, Math.floor((seconds - FIRST_WAVE_TIME) / UPGRADE_INTERVAL));
}

/** La vague `number` contient-elle un canon (hors super sbire) ? */
export function hasSiegeMinion(number: number): boolean {
  if (number < 3) return false;
  if (number <= 27) return number % 3 === 0;
  if (number < 55) return (number - 27) % 2 === 0;
  return true;
}

/** Or d'un sbire de ce type à ce nombre d'améliorations. */
export function minionGold(kind: MinionKind, upgrades: number): number {
  switch (kind) {
    case 'melee':
      return MELEE_GOLD;
    case 'caster':
      return CASTER_GOLD;
    default:
      return SIEGE_BASE_GOLD + SIEGE_GOLD_PER_UPGRADE * upgrades;
  }
}

/** Des super sbires sortent-ils avec la vague `number` ? Oui entre la chute et la renaissance, sauf les 2 dernières vagues. */
export function superMinionsActive(number: number, supers: SuperMinionOptions): boolean {
  if (supers.count === 0) return false;
  const time = waveSpawnTime(number);
  const respawn = supers.fromSeconds + INHIBITOR_RESPAWN;
  return time > supers.fromSeconds && waveSpawnTime(number + SUPER_STOP_WAVES) < respawn;
}

/** Effectif de chaque type dans la vague `number`, dans l'ordre d'apparition. */
export function waveComposition(number: number, supers: SuperMinionOptions = {count: 0, fromSeconds: 0}): Record<MinionKind, number> {
  const time = waveSpawnTime(number);
  const superCount = superMinionsActive(number, supers) ? supers.count : 0;
  const siege = superCount === 0 && hasSiegeMinion(number) ? 1 : 0;
  const melee = 3 - (siege && time >= MELEE_CUT_TIME ? 1 : 0);
  const caster = time >= CASTER_CUT_TIME ? 2 : 3;
  return {super: superCount, melee, siege, caster};
}

export function buildWave(number: number, supers?: SuperMinionOptions): Wave {
  const time = waveSpawnTime(number);
  const upgrades = upgradesAt(time);
  const composition = waveComposition(number, supers);
  const minions: Minion[] = [];
  for (const kind of MINION_KINDS) {
    for (let i = 0; i < composition[kind]; i++) {
      minions.push({key: `${number}-${minions.length}`, kind, gold: minionGold(kind, upgrades)});
    }
  }
  return {number, time, upgrades, minions};
}

/** Toutes les vagues qui apparaissent au plus tard à `endSeconds`. */
export function buildWaves(options: WaveOptions): Wave[] {
  const waves: Wave[] = [];
  for (let number = 1; waveSpawnTime(number) <= options.endSeconds; number++) {
    waves.push(buildWave(number, options.supers));
  }
  return waves;
}

export interface WaveResult {
  wave: Wave;
  /** Or d'un farm parfait pour cette vague / de ce que tu en prends. */
  perfect: number;
  earned: number;
  /** Cumulés jusqu'à cette vague comprise. */
  perfectTotal: number;
  earnedTotal: number;
  /** Sbires de la vague / sbires achevés (CS). */
  count: number;
  hit: number;
}

export interface FarmSummary {
  perfect: number;
  earned: number;
  /** Or perdu par rapport au farm parfait (toujours ≥ 0). */
  lost: number;
  count: number;
  hit: number;
  /** Part de l'or pris, de 0 à 1 (1 quand il n'y a rien à farmer). */
  efficiency: number;
}

/** Or par vague et cumulé ; `missed` = clés des sbires que tu laisses passer. */
export function computeFarm(waves: readonly Wave[], missed: ReadonlySet<string>): WaveResult[] {
  let perfectTotal = 0;
  let earnedTotal = 0;
  return waves.map((wave) => {
    let perfect = 0;
    let earned = 0;
    let hit = 0;
    for (const minion of wave.minions) {
      perfect += minion.gold;
      if (!missed.has(minion.key)) {
        earned += minion.gold;
        hit++;
      }
    }
    perfectTotal += perfect;
    earnedTotal += earned;
    return {wave, perfect, earned, perfectTotal, earnedTotal, count: wave.minions.length, hit};
  });
}

export function summarizeFarm(results: readonly WaveResult[]): FarmSummary {
  const last = results[results.length - 1];
  const perfect = last?.perfectTotal ?? 0;
  const earned = last?.earnedTotal ?? 0;
  const count = results.reduce((sum, r) => sum + r.count, 0);
  const hit = results.reduce((sum, r) => sum + r.hit, 0);
  return {perfect, earned, lost: perfect - earned, count, hit, efficiency: perfect > 0 ? earned / perfect : 1};
}

/** Copie de `missed` où les sbires `keys` sont manqués (`miss`) ou de nouveau achevés. */
export function setMissed(missed: ReadonlySet<string>, keys: readonly string[], miss: boolean): Set<string> {
  const next = new Set(missed);
  for (const key of keys) {
    if (miss) next.add(key);
    else next.delete(key);
  }
  return next;
}

/** Les clés qui ne sont plus dans `waves` (durée raccourcie, super sbires changés) n'ont plus lieu d'être. */
export function pruneMissed(missed: ReadonlySet<string>, waves: readonly Wave[]): Set<string> {
  const valid = new Set(waves.flatMap((wave) => wave.minions.map((m) => m.key)));
  return new Set([...missed].filter((key) => valid.has(key)));
}

/** « 14:25 » à partir de secondes. */
export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Or perdu, par type de sbire, à cause des sbires manqués. */
export function lostByKind(waves: readonly Wave[], missed: ReadonlySet<string>): Record<MinionKind, number> {
  const lost: Record<MinionKind, number> = {super: 0, melee: 0, siege: 0, caster: 0};
  for (const wave of waves) {
    for (const minion of wave.minions) {
      if (missed.has(minion.key)) lost[minion.kind] += minion.gold;
    }
  }
  return lost;
}
