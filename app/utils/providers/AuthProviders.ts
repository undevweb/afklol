import type {AuthProvider} from "~/utils/types/AuthProviderType";

// Aucun fournisseur externe n'est câblé : la connexion se fait par identifiant et mot de passe. Pour en ajouter un
// (Discord...), y déclarer son adresse d'autorisation (modèle : stacks/kits-starters.md, « Connexion externe »).
export const authProviders: AuthProvider[] = [];
