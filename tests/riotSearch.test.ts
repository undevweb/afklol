// Lancer : `node --test "tests/*.test.ts"` (Node ≥ 22.18, types retirés nativement ; aucune dépendance).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isSearchable, suggestionQuery, withTagSeparator} from '../app/utils/functions/riotSearch.ts';

test('un pseudo seul est recherchable, sauf en mode tag requis', () => {
  assert.equal(isSearchable('Faker'), true);
  assert.equal(isSearchable('  Faker '), true);
  assert.equal(isSearchable('Faker', true), false);
});

test('un pseudo trop court ou trop long est refusé', () => {
  assert.equal(isSearchable('ab'), false);
  assert.equal(isSearchable('a'.repeat(17)), false);
});

test('un Riot ID complet est recherchable dans les deux modes', () => {
  assert.equal(isSearchable('Faker#KR1'), true);
  assert.equal(isSearchable('Faker#KR1', true), true);
  assert.equal(isSearchable('Faker#'), false);
  assert.equal(isSearchable('Faker#K'), false);
  assert.equal(isSearchable('Faker#TOOLONG'), false);
});

test('la requête de suggestions demande 2 caractères de pseudo', () => {
  assert.equal(suggestionQuery('F'), null);
  assert.equal(suggestionQuery('#KR1'), null);
  assert.equal(suggestionQuery(' Fa '), 'Fa');
  assert.equal(suggestionQuery('Faker#K'), 'Faker#K');
});

test('« Pseudo# » invite à écrire le tag', () => {
  assert.equal(withTagSeparator('Faker'), 'Faker#');
  assert.equal(withTagSeparator('Faker#KR'), 'Faker#KR');
});
