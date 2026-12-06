// Lancer : `node --test "tests/*.test.ts"` (Node ≥ 22.18, types retirés nativement ; aucune dépendance).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWave,
  buildWaves,
  computeFarm,
  formatClock,
  hasSiegeMinion,
  lostByKind,
  minionGold,
  pruneMissed,
  setMissed,
  summarizeFarm,
  upgradesAt,
  superMinionsActive,
  waveComposition,
  waveSpawnTime,
} from '../app/utils/functions/minionWaves.ts';

const goldOf = (wave: number) => buildWave(wave).minions.reduce((s, m) => s + m.gold, 0);

test('calendrier : 30 s, puis 25 s dès 14:00, puis 20 s dès 29:50', () => {
  assert.equal(waveSpawnTime(1), 30);
  assert.equal(waveSpawnTime(3), 90);
  assert.equal(waveSpawnTime(28), 14 * 60);
  assert.equal(waveSpawnTime(29), 14 * 60 + 25);
  assert.equal(waveSpawnTime(66), 29 * 60 + 50);
  assert.equal(waveSpawnTime(67), 30 * 60 + 10);
});

test('améliorations : 0 à 0:30, +1 toutes les 90 s', () => {
  assert.equal(upgradesAt(30), 0);
  assert.equal(upgradesAt(119), 0);
  assert.equal(upgradesAt(120), 1);
  assert.equal(upgradesAt(14 * 60), 9);
  assert.equal(upgradesAt(25 * 60), 16);
  assert.equal(upgradesAt(30 * 60), 19);
});

test('canons : 1ʳᵉ vague 1:30, 1 sur 3, 1 sur 2 dès 13:30, chaque vague dès 25:15', () => {
  const siegeWaves = Array.from({length: 60}, (_, i) => i + 1).filter(hasSiegeMinion);
  assert.deepEqual(siegeWaves.slice(0, 9), [3, 6, 9, 12, 15, 18, 21, 24, 27]);
  // séquences citées par le wiki : 12:00, 13:30, 14:25, 15:15
  assert.deepEqual([24, 27, 29, 31].map(waveSpawnTime), [720, 810, 865, 915]);
  assert.ok([24, 27, 29, 31].every(hasSiegeMinion));
  assert.ok(![28, 30].some(hasSiegeMinion));
  assert.ok(hasSiegeMinion(53) && hasSiegeMinion(55) && hasSiegeMinion(56) && hasSiegeMinion(57));
  assert.ok(!hasSiegeMinion(54));
  assert.equal(waveSpawnTime(53), 24 * 60 + 25);
  assert.equal(waveSpawnTime(55), 25 * 60 + 15);
  assert.equal(waveSpawnTime(56), 25 * 60 + 40);
});

test('composition : mêlée -1 avec un canon dès 14:00, distance -1 dès 30:00', () => {
  assert.deepEqual(waveComposition(1), {super: 0, melee: 3, siege: 0, caster: 3});
  assert.deepEqual(waveComposition(3), {super: 0, melee: 3, siege: 1, caster: 3});
  assert.deepEqual(waveComposition(27), {super: 0, melee: 3, siege: 1, caster: 3});
  assert.deepEqual(waveComposition(29), {super: 0, melee: 2, siege: 1, caster: 3});
  assert.deepEqual(waveComposition(28), {super: 0, melee: 3, siege: 0, caster: 3});
  assert.deepEqual(waveComposition(66), {super: 0, melee: 2, siege: 1, caster: 3});
  assert.deepEqual(waveComposition(67), {super: 0, melee: 2, siege: 1, caster: 2});
});

test('or par sbire : mêlée 20, distance 14, canon 50 + 1 par amélioration', () => {
  assert.equal(minionGold('melee', 12), 20);
  assert.equal(minionGold('caster', 12), 14);
  assert.equal(minionGold('siege', 0), 50);
  assert.equal(minionGold('siege', 9), 59);
  assert.equal(minionGold('super', 16), 66);
});

test('recoupement avec le tableau « Wave Gold Value » du wiki (siège 59 / 66 / 69)', () => {
  // 0:30 : moyenne sur 3 vagues, un canon à 50 (vague 3) ; 118,66 or
  assert.ok(Math.abs((goldOf(1) + goldOf(2) + goldOf(3)) / 3 - 118.66) < 0.01);
  // 25:00 : 2 mêlée + 3 distance + canon à 66 = 148
  assert.equal(buildWave(55).upgrades, 16); // 25:15
  assert.equal(2 * 20 + 3 * 14 + 66, 148);
  assert.equal(buildWave(55).minions.reduce((s, m) => s + m.gold, 0), 2 * 20 + 3 * 14 + 66);
  // 30:00 : 2 mêlée + 2 distance + canon à 69 = 137
  assert.equal(buildWave(67).minions.reduce((s, m) => s + m.gold, 0), 2 * 20 + 2 * 14 + 69);
});

test('super sbires : à l’avant, remplacent le canon, seulement après la chute', () => {
  const supers = {count: 2 as const, fromSeconds: 20 * 60};
  // avant la chute (vague 28 à 14:00) : composition normale
  assert.deepEqual(waveComposition(28, supers), waveComposition(28));
  // vague 50 (23:10) : deux super sbires, pas de canon, trois mêlée
  assert.deepEqual(waveComposition(50, supers), {super: 2, melee: 3, siege: 0, caster: 3});
  const wave = buildWave(50, supers);
  assert.equal(wave.minions[0]?.kind, 'super');
  assert.equal(wave.minions[0]?.gold, 50 + upgradesAt(wave.time));
  assert.deepEqual(wave.minions.map((m) => m.kind), ['super', 'super', 'melee', 'melee', 'melee', 'caster', 'caster', 'caster']);
  assert.equal(waveComposition(50, {count: 1, fromSeconds: 20 * 60}).super, 1);
});

test('super sbires : 5 min après la chute, moins les 2 dernières vagues', () => {
  const supers = {count: 1 as const, fromSeconds: 20 * 60};
  const active = Array.from({length: 120}, (_, i) => i + 1).filter((n) => superMinionsActive(n, supers));
  assert.ok(active.every((n) => waveSpawnTime(n) > 1200 && waveSpawnTime(n) < 1500));
  assert.equal(superMinionsActive(53, {count: 0, fromSeconds: 0}), false);
  // vagues toutes les 25 s : 12 vagues entre 20:00 et 25:00, moins les 2 dernières
  assert.equal(active.length, 10);
  const last = active[active.length - 1]!;
  assert.ok(waveSpawnTime(last + 2) < 1500 && waveSpawnTime(last + 3) >= 1500);
  // à 30 s d'écart (avant 14:00) : 9 vagues strictement entre les deux instants, moins 2
  const early = Array.from({length: 27}, (_, i) => i + 1).filter((n) => superMinionsActive(n, {count: 1, fromSeconds: 300}));
  assert.equal(early.length, 7); // la page Inhibitor du wiki dit « 8 vagues » (approximation)
});

test('buildWaves : bornée par la durée, clés uniques', () => {
  const waves = buildWaves({endSeconds: 15 * 60});
  assert.equal(waves.length, 30); // 28 vagues jusqu'à 14:00, puis 14:25 et 14:50
  assert.equal(waves[0]?.time, 30);
  assert.ok(waves[waves.length - 1]!.time <= 900);
  assert.ok(waveSpawnTime(waves.length + 1) > 900);
  const keys = waves.flatMap((w) => w.minions.map((m) => m.key));
  assert.equal(new Set(keys).size, keys.length);
});

test('farm : parfait, ratés, cumul, résumé', () => {
  const waves = buildWaves({endSeconds: 3 * 60});
  const perfect = computeFarm(waves, new Set());
  const summary = summarizeFarm(perfect);
  assert.equal(summary.lost, 0);
  assert.equal(summary.efficiency, 1);
  assert.equal(summary.hit, summary.count);
  const siege = waves[2]!.minions.find((m) => m.kind === 'siege')!;
  const missed = setMissed(new Set(), [siege.key, waves[0]!.minions[0]!.key], true);
  const results = computeFarm(waves, missed);
  assert.equal(results[0]!.earned, results[0]!.perfect - 20);
  assert.equal(results[2]!.earned, results[2]!.perfect - 50);
  assert.equal(results[2]!.earnedTotal, results[2]!.perfectTotal - 70);
  const lossy = summarizeFarm(results);
  assert.equal(lossy.lost, 70);
  assert.equal(lossy.hit, lossy.count - 2);
  assert.ok(lossy.efficiency < 1);
  assert.equal(setMissed(missed, [siege.key], false).has(siege.key), false);
  assert.equal(missed.has(siege.key), true); // l'ensemble d'origine n'est pas modifié
});

test('résumé vide et purge des clés obsolètes', () => {
  assert.deepEqual(summarizeFarm([]), {perfect: 0, earned: 0, lost: 0, count: 0, hit: 0, efficiency: 1});
  const waves = buildWaves({endSeconds: 120});
  assert.deepEqual([...pruneMissed(new Set(['1-0', '99-0']), waves)], ['1-0']);
});

test('formatClock', () => {
  assert.equal(formatClock(30), '0:30');
  assert.equal(formatClock(865), '14:25');
});

test('or perdu par type', () => {
  const waves = buildWaves({endSeconds: 3 * 60});
  const keys = waves.flatMap((w) => w.minions).filter((m) => m.kind !== 'caster').map((m) => m.key);
  const lost = lostByKind(waves, new Set(keys));
  assert.equal(lost.caster, 0);
  assert.equal(lost.siege, 50 + 51); // vagues 3 (1:30) et 6 (3:00)
  assert.equal(lost.melee, 20 * 3 * 6 /* 6 vagues de 3 mêlée */);
  assert.equal(lost.super, 0);
});
