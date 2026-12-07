// Lancer : `node --test "tests/*.test.ts"` (Node ≥ 22.18).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {computeStats} from '../app/utils/functions/duel.ts';
import {defaultExcluded, defaultSpellRank, mitigate, spellDamage} from '../app/utils/functions/spellDamage.ts';

const near = (actual: number, expected: number, epsilon = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < epsilon, `${actual} ≠ ${expected}`);

const base = {
  hp: 600, hpperlevel: 100, mp: 300, mpperlevel: 40, movespeed: 340, armor: 30, armorperlevel: 4, spellblock: 32,
  spellblockperlevel: 2, attackrange: 175, hpregen: 5, hpregenperlevel: 0.5, mpregen: 0, mpregenperlevel: 0, crit: 0,
  critperlevel: 0, attackdamage: 60, attackdamageperlevel: 5, attackspeed: 0.65, attackspeedperlevel: 2,
};

const caster = computeStats(base, 1, [{attackDamage: 40, abilityPower: 100}]);
const target = {...computeStats(base, 1), armor: 100, magicResist: 100};

// Q d'Aatrox (extrait réel) : QBaseDamage [10, 25, 40, 55, 70] (rang 1 → 5) + ratio d'attaque totale [0.6, 0.675, 0.75, 0.825, 0.9]
const aatroxQ = {
  maxRank: 5,
  components: [{
    id: 'QDamage',
    type: 'physical' as const,
    terms: [
      {stat: null, values: [10, 25, 40, 55, 70]},
      {stat: 'ad' as const, values: [0.6, 0.675, 0.75, 0.825, 0.9]},
    ],
  }],
};

test('formule : points fixes + ratios d’une stat, par rang', () => {
  const r1 = spellDamage(aatroxQ, {rank: 1, caster, target})!;
  near(r1.raw, 10 + 0.6 * 100); // AD total = 60 + 40
  near(r1.dealt, 70 * 0.5); // 100 d'armure : moitié
  const r5 = spellDamage(aatroxQ, {rank: 5, caster, target})!;
  near(r5.raw, 70 + 0.9 * 100);
  assert.ok(r5.dealt > r1.dealt);
});

test('rang borné au rang maximal et à 1', () => {
  near(spellDamage(aatroxQ, {rank: 99, caster, target})!.raw, 160);
  near(spellDamage(aatroxQ, {rank: 0, caster, target})!.raw, 70);
});

test('ratios sur AD bonus, AD de base, puissance, PV bonus', () => {
  const spell = {
    maxRank: 3,
    components: [{
      id: 'X', type: 'magic' as const,
      terms: [
        {stat: 'bonusAd' as const, values: [1, 1, 1]},
        {stat: 'baseAd' as const, values: [1, 1, 1]},
        {stat: 'ap' as const, values: [0.5, 0.5, 0.5]},
      ],
    }],
  };
  near(spellDamage(spell, {rank: 1, caster, target})!.raw, 40 + 60 + 50);
});

test('résistances : magiques par la RM et ses pénétrations, vrais inchangés', () => {
  const pen = computeStats(base, 1, [{magicPenetrationPercent: 40, magicPenetrationFlat: 10, lethality: 20, armorPenetrationPercent: 35}]);
  near(mitigate(100, 'true', pen, target), 100);
  near(mitigate(100, 'magic', pen, target), 100 * 100 / (100 + (100 * 0.6 - 10)));
  near(mitigate(100, 'physical', pen, target), 100 * 100 / (100 + (100 * 0.65 - 20)));
});

test('stats de la cible : PV max, PV actuels, PV manquants', () => {
  const spell = (stat: 'targetMaxHealth' | 'targetCurrentHealth' | 'targetMissingHealth') => ({
    maxRank: 1, components: [{id: 'P', type: 'true' as const, terms: [{stat, values: [0.1]}]}],
  });
  near(spellDamage(spell('targetMaxHealth'), {rank: 1, caster, target, targetHealthPercent: 50})!.raw, 60);
  near(spellDamage(spell('targetCurrentHealth'), {rank: 1, caster, target, targetHealthPercent: 50})!.raw, 30);
  near(spellDamage(spell('targetMissingHealth'), {rank: 1, caster, target, targetHealthPercent: 50})!.raw, 30);
});

test('terme par niveau et nombre de coups', () => {
  const spell = {
    maxRank: 3,
    components: [{
      id: 'L', type: 'true' as const, hits: 3,
      terms: [{stat: null, byLevel: Array.from({length: 18}, (_, i) => 10 + i)}],
    }],
  };
  near(spellDamage(spell, {rank: 1, caster, target})!.raw, 10 * 3);
  const l10 = computeStats(base, 10);
  near(spellDamage(spell, {rank: 1, caster: l10, target})!.raw, 19 * 3);
});

test('exécution, pourcentage de la vie, sort sans dégâts', () => {
  const big = {maxRank: 1, components: [{id: 'B', type: 'true' as const, terms: [{stat: null, values: [5000]}]}]};
  const result = spellDamage(big, {rank: 1, caster, target})!;
  assert.equal(result.kills, true);
  assert.ok(result.percentOfTargetHealth > 100);
  assert.equal(spellDamage(null, {rank: 1, caster, target}), null);
  assert.equal(spellDamage({maxRank: 1, components: []}, {rank: 1, caster, target}), null);
  assert.equal(spellDamage(aatroxQ, {rank: 1, caster, target})!.kills, false);
});

test('rang par défaut : ultime à 6/11/16, autres sorts un point tous les 2 niveaux', () => {
  assert.equal(defaultSpellRank('Q', 1, 5), 1);
  assert.equal(defaultSpellRank('Q', 9, 5), 5);
  assert.equal(defaultSpellRank('Q', 18, 5), 5);
  assert.equal(defaultSpellRank('R', 5, 3), 0);
  assert.equal(defaultSpellRank('R', 6, 3), 1);
  assert.equal(defaultSpellRank('R', 11, 3), 2);
  assert.equal(defaultSpellRank('R', 16, 3), 3);
  assert.equal(defaultSpellRank('passive', 18, 1), 0);
});

test('variantes : écartées des totaux par défaut, comptables à la demande', () => {
  const spell = {
    maxRank: 1,
    components: [
      {id: 'QDamage', type: 'true' as const, terms: [{stat: null, values: [100]}]},
      {id: 'QEdgeDamage', variantOf: 'QDamage', type: 'true' as const, terms: [{stat: null, values: [175]}]},
    ],
  };
  assert.deepEqual([...defaultExcluded(spell)], ['QEdgeDamage']);
  const byDefault = spellDamage(spell, {rank: 1, caster, target})!;
  near(byDefault.dealt, 100);
  assert.deepEqual(byDefault.components.map((c) => c.counted), [true, false]);
  near(byDefault.components[1]!.dealt, 175); // toujours calculée, pour l'affichage
  near(spellDamage(spell, {rank: 1, caster, target, excluded: new Set(['QDamage'])})!.dealt, 175);
  near(spellDamage(spell, {rank: 1, caster, target, excluded: new Set()})!.dealt, 275);
});
