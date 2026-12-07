// Lancer : `node --test "tests/*.test.ts"` (Node ≥ 22.18). Les imports de types sont retirés à l'exécution.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  autoAttackDamage,
  computeStats,
  damageTakenRatio,
  effectiveArmor,
  growthFactor,
  simulateDuel,
  sumItemStats,
  summarizeSide,
  type FighterStats,
} from '../app/utils/functions/duel.ts';

const near = (actual: number, expected: number, epsilon = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < epsilon, `${actual} ≠ ${expected}`);

// Aatrox (Data Dragon 16.23.1)
const aatrox = {
  hp: 650, hpperlevel: 114, mp: 0, mpperlevel: 0, movespeed: 345, armor: 38, armorperlevel: 4.8, spellblock: 32,
  spellblockperlevel: 2.05, attackrange: 175, hpregen: 3, hpregenperlevel: 0.5, mpregen: 0, mpregenperlevel: 0, crit: 0,
  critperlevel: 0, attackdamage: 60, attackdamageperlevel: 0, attackspeed: 0.651, attackspeedperlevel: 2.5,
};

test('croissance : niveau 1 = base, niveau 18 = base + 17 × gain', () => {
  assert.equal(growthFactor(1), 0);
  near(growthFactor(2), 0.72);
  near(growthFactor(18), 17);
  assert.equal(growthFactor(99), growthFactor(18));
  assert.equal(growthFactor(0), 0);
  const l18 = computeStats(aatrox, 18);
  near(l18.health, 650 + 114 * 17);
  near(l18.armor, 38 + 4.8 * 17);
  near(l18.attackSpeed, 0.651 * (1 + 2.5 * 17 / 100));
  assert.equal(computeStats(aatrox, 1).health, 650);
});

test('objets : somme des stats, vitesse d’attaque en %, plafond à 2,5', () => {
  const total = sumItemStats([{attackDamage: 75, critChance: 25}, {attackDamage: 35, critChance: 25, critDamage: 30}, {}]);
  assert.equal(total.attackDamage, 110);
  assert.equal(total.critChance, 50);
  assert.equal(total.critDamage, 30);
  const fast = computeStats(aatrox, 1, [{attackSpeed: 400}]);
  assert.equal(fast.attackSpeed, 2.5);
  near(computeStats(aatrox, 1, [{attackSpeed: 40}]).attackSpeed, 0.651 * 1.4);
  assert.equal(computeStats(aatrox, 1, [{critChance: 250}]).critChance, 100);
});

test('armure : 100 d’armure = moitié des dégâts ; pénétration puis létalité, jamais sous 0', () => {
  near(damageTakenRatio(100), 0.5);
  near(damageTakenRatio(0), 1);
  near(damageTakenRatio(-100), 2 - 100 / 200);
  near(effectiveArmor(100, 35, 0), 65);
  near(effectiveArmor(100, 35, 25), 40);
  assert.equal(effectiveArmor(20, 0, 50), 0);
  assert.equal(effectiveArmor(-30, 40, 20), -30); // sans effet sur une armure négative
});

test('coup : critique à 200 % + dégâts critiques bonus, espérance 1 + chance × (multiplicateur − 1)', () => {
  const attacker = {...computeStats(aatrox, 1), attackDamage: 100, critChance: 50, critDamage: 30};
  const defender = {...computeStats(aatrox, 1), armor: 100};
  const hit = autoAttackDamage(attacker, defender);
  near(hit.normal, 50);
  near(hit.crit, 50 * 2.3);
  near(hit.average, 50 * (1 + 0.5 * 1.3));
  const pen = autoAttackDamage({...attacker, armorPenetrationPercent: 100}, defender);
  near(pen.normal, 100);
});

test('résumé : dégâts par seconde et coups pour tuer', () => {
  const a = {...computeStats(aatrox, 1), attackDamage: 100, attackSpeed: 1, health: 1000};
  const b = {...computeStats(aatrox, 1), armor: 0, health: 450};
  const side = summarizeSide(a, b);
  near(side.dps, 100);
  assert.equal(side.hitsToKill, 5);
  near(side.timeToKill, 4); // 5 coups à 1 par seconde, le premier à t = 0
  assert.equal(summarizeSide({...a, attackDamage: 0}, b).timeToKill, Infinity);
});

const fighter = (over: Partial<FighterStats>): FighterStats => ({
  ...computeStats(aatrox, 1), armor: 0, healthRegen: 0, attackSpeed: 1, attackDamage: 100, health: 1000, ...over,
});

test('duel : le plus rapide à tuer gagne, la vie restante est cohérente', () => {
  const result = simulateDuel(fighter({attackDamage: 150}), fighter({}));
  assert.equal(result.winner, 'a');
  assert.equal(result.healthB, 0);
  assert.ok(result.healthA > 0);
  assert.equal(result.timeline[0]!.a, 1000);
  assert.ok(result.duration > 0);
  const reverse = simulateDuel(fighter({}), fighter({attackDamage: 150}));
  assert.equal(reverse.winner, 'b');
});

test('duel : miroir = match nul ; vitesse d’attaque supérieure l’emporte', () => {
  assert.equal(simulateDuel(fighter({}), fighter({})).winner, 'draw');
  assert.equal(simulateDuel(fighter({attackSpeed: 2}), fighter({})).winner, 'a');
});

test('duel : vol de vie, régénération, absence de dégâts', () => {
  const drain = simulateDuel(fighter({lifeSteal: 20}), fighter({}));
  assert.equal(drain.winner, 'a');
  const plain = simulateDuel(fighter({}), fighter({}));
  assert.equal(plain.winner, 'draw');
  // les soins ne sauvent pas un mort : 10 coups chacun, les deux tombent ensemble
  assert.equal(simulateDuel(fighter({lifeSteal: 5}), fighter({lifeSteal: 5})).winner, 'draw');
  // régénération trop forte pour les dégâts : pas de vainqueur
  const wall = simulateDuel(fighter({attackDamage: 1}), fighter({attackDamage: 1, healthRegen: 50}));
  assert.equal(wall.winner, 'none');
  assert.equal(simulateDuel(fighter({attackDamage: 0}), fighter({attackDamage: 0})).winner, 'none');
});
