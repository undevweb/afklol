import type {CompositionInterface} from "~/utils/interfaces/CompositionInterface";

/** Les filtres proposés : les régions d'abord, puis les peuples, chacun une fois, dans l'ordre de la liste. */
export function compositionThemes(compositions: CompositionInterface[]): { theme: string; kind: string }[] {
  const themes: { theme: string; kind: string }[] = [];

  for (const kind of ['region', 'race']) {
    for (const composition of compositions) {
      if (composition.kind === kind && !themes.some((item) => item.theme === composition.theme)) {
        themes.push({theme: composition.theme, kind});
      }
    }
  }

  return themes;
}

/** Les compositions du filtre choisi ; toutes quand il est vide ou inconnu. */
export function filterCompositions(compositions: CompositionInterface[], theme: string): CompositionInterface[] {
  const filtered = compositions.filter((composition) => composition.theme === theme);

  return theme && filtered.length > 0 ? filtered : compositions;
}
