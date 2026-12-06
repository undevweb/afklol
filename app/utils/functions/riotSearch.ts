/** Recherche de joueur : un pseudo seul (3 à 16 caractères) ou un Riot ID complet « Pseudo#TAG » (tag de 2 à 5). */

const NAME = /^.{3,16}$/;
const FULL = /^.{3,16}#[^#]{2,5}$/;

export const hasTag = (input: string): boolean => input.includes('#');

/**
 * La saisie peut-elle être envoyée ? En mode « tag requis » (après un échec du pseudo seul), le tag devient obligatoire.
 * Un pseudo seul est accepté : l'API essaie le tag courant de la région.
 */
export function isSearchable(input: string, tagRequired = false): boolean {
  const value = input.trim();

  if (hasTag(value)) {
    return FULL.test(value);
  }

  return !tagRequired && NAME.test(value);
}

/** Le début à chercher dans les suggestions : au moins 2 caractères du pseudo. */
export const suggestionQuery = (input: string): string | null => {
  const value = input.trim();

  return value.replace(/#.*/, '').length >= 2 ? value.slice(0, 22) : null;
};

/** La saisie qui ramène au mode « Pseudo# » : le tag reste à écrire. */
export const withTagSeparator = (input: string): string => {
  const value = input.trim();

  return hasTag(value) ? value : `${value}#`;
};
