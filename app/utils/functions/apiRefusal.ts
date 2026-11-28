/**
 * Refus « métier » de l'API : un code dans `data.message` (400/409), traduit ici en message pour l'utilisateur.
 * `useCustomApiFetch` affiche le toast ; un code inconnu (validation de formulaire, par exemple) reste silencieux.
 */
const REFUSALS: Record<string, string> = {
  LAST_ADMIN: 'Il doit rester au moins un administrateur.',
  CANNOT_DEMOTE_SELF: 'Vous ne pouvez pas vous retirer le rôle administrateur à vous-même.',
  CANNOT_DELETE_SELF: 'Vous ne pouvez pas supprimer votre propre compte ici.',
  USER_ALREADY_EXISTS: 'Cet identifiant est déjà pris.',
  EMAIL_ALREADY_USED: 'Cette adresse e-mail est déjà utilisée par un autre compte.',
  EMAIL_REQUIRED: 'Indiquez une adresse e-mail.',
  PASSWORD_REQUIRED: 'Saisissez votre mot de passe actuel pour changer d’adresse.',
  PASSWORD_INVALID: 'Mot de passe incorrect.',
  SOCIAL_ACCOUNT_TAKEN: 'Ce compte est déjà lié à un autre utilisateur.',
  PROVIDER_ALREADY_LINKED: 'Ce fournisseur est déjà lié à votre compte.',
  PROVIDER_NOT_LINKABLE: 'Ce fournisseur ne peut pas être lié à un compte.',
  LAST_LOGIN_METHOD: 'Impossible : c’est votre dernière façon de vous connecter.',
  SOCIAL_PROVIDER_NOT_CONFIGURED: 'Ce fournisseur de connexion n’est pas configuré sur le serveur.',
};

export function apiRefusalMessage(code: unknown): string | null {
  return typeof code === 'string' ? (REFUSALS[code] ?? null) : null;
}
