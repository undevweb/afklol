// Lancer : `node --test "tests/*.test.ts"` (Node ≥ 22.18, types retirés nativement ; aucune dépendance).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compositionThemes, filterCompositions} from '../app/utils/functions/compositions.ts';

const make = (slug: string, kind: 'region' | 'race', theme: string) =>
    ({slug, kind, theme, id: slug, name: slug, plan: '', strengths: [], weaknesses: [], members: []});

const list = [make('yordle', 'race', 'yordle'), make('noxus', 'region', 'noxus'), make('ionia', 'region', 'ionia')];

test('filtres : les régions d’abord, puis les peuples, chacun une fois', () => {
  assert.deepEqual(compositionThemes(list).map((item) => item.theme), ['noxus', 'ionia', 'yordle']);
  assert.deepEqual(compositionThemes([...list, make('noxus-2', 'region', 'noxus')]).length, 3);
  assert.deepEqual(compositionThemes([]), []);
});

test('filtre : le thème choisi ; tout si vide ou inconnu', () => {
  assert.deepEqual(filterCompositions(list, 'noxus').map((item) => item.slug), ['noxus']);
  assert.equal(filterCompositions(list, '').length, 3);
  assert.equal(filterCompositions(list, 'inconnu').length, 3);
});
