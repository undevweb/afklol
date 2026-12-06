import type {Lane} from "~/utils/interfaces/ChampionInterface";

/** Un champion de la composition, à son poste. */
export interface CompositionMemberInterface {
  role: Lane;
  /** Clé Riot : adresse de sa fiche (`/champions/<key>`). */
  key: number;
  name: string;
  avatar: string;
}

export interface CompositionInterface {
  id: string;
  slug: string;
  /** `region` (Noxus, Ionia...) ou `race` (yordles, vastayas, darkins). */
  kind: 'region' | 'race';
  /** Identifiant de la région ou du peuple : sert de filtre et de clé de traduction. */
  theme: string;
  name: string;
  plan: string;
  strengths: string[];
  weaknesses: string[];
  members: CompositionMemberInterface[];
}
