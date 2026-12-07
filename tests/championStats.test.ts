// Lancer : `node --test "tests/*.test.ts"`
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {computeStats, ddragonLocale, growthFactor, parseItems, statAtLevel, totalGold} from '../app/utils/functions/championStats.ts';
import type {BaseStatsInterface, TheoryItemInterface} from '../app/utils/functions/championStats.ts';

const base: BaseStatsInterface = {
  hp: 600, hpperlevel: 100, mp: 300, mpperlevel: 40, movespeed: 340, armor: 30, armorperlevel: 4, spellblock: 32,
  spellblockperlevel: 1.3, attackrange: 175, hpregen: 8, hpregenperlevel: 1, mpregen: 7, mpregenperlevel: 0.5,
  crit: 0, critperlevel: 0, attackdamage: 60, attackdamageperlevel: 3, attackspeed: 0.65, attackspeedperlevel: 2,
};

const item = (stats: Record<string, number>, gold = 1000): TheoryItemInterface =>
  ({id: 1, name: 'x', plaintext: '', description: '', gold, image: 'x.png', tags: [], stats});

test('le facteur de croissance vaut 0 au niveau 1 et 17 × 1,0 au niveau 18', () => {
  assert.equal(growthFactor(1), 0);
  assert.ok(Math.abs(growthFactor(18) - 17 * (0.7025 + 0.0175 * 17)) < 1e-9);
  assert.equal(growthFactor(99), growthFactor(18));
});

test('statAtLevel ajoute la croissance à la base', () => {
  assert.equal(statAtLevel(600, 100, 1), 600);
  assert.ok(statAtLevel(600, 100, 18) > 600 + 100 * 16);
});

test('les objets ajoutent leurs bonus', () => {
  const stats = computeStats(base, 1, [item({FlatPhysicalDamageMod: 75, FlatCritChanceMod: 0.25, PercentAttackSpeedMod: 0.5})]);

  assert.equal(stats.attackdamage, 135);
  assert.equal(stats.crit, 25);
  assert.ok(Math.abs(stats.attackspeed - 0.975) < 1e-9);
});

test('la vitesse d\'attaque est plafonnée à 2,5 et le critique à 100 %', () => {
  const stats = computeStats(base, 18, [item({PercentAttackSpeedMod: 5, FlatCritChanceMod: 3})]);

  assert.equal(stats.attackspeed, 2.5);
  assert.equal(stats.crit, 100);
});

test('totalGold, ddragonLocale et parseItems', () => {
  assert.equal(totalGold([item({}, 300), item({}, 450)]), 750);
  assert.equal(ddragonLocale('fr'), 'fr_FR');
  assert.equal(ddragonLocale('pt'), 'en_US');

  const items = parseItems({
    '1': {name: 'B', description: '', gold: {total: 500, purchasable: true}, image: {full: '1.png'}, maps: {'11': true}},
    '2': {name: 'A', description: '', gold: {total: 300, purchasable: true}, image: {full: '2.png'}, maps: {'11': true}},
    '3': {name: 'ARAM', description: '', gold: {total: 300, purchasable: true}, image: {full: '3.png'}, maps: {'11': false}},
    '4': {name: 'A', description: '', gold: {total: 300, purchasable: true}, image: {full: '4.png'}, maps: {'11': true}},
  });
  assert.deepEqual(items.map((i) => i.id), [2, 1]);
});
