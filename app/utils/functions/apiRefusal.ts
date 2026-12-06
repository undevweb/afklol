/**
 * Refus « métier » de l'API : un code dans `data.message` (400/409), traduit ici en message pour l'utilisateur
 * (clés `refusal.<CODE>` des fichiers de langue). `useCustomApiFetch` affiche le toast ; un code inconnu (validation de
 * formulaire, par exemple) reste silencieux.
 */
const REFUSAL_CODES = [
  'LAST_ADMIN',
  'CANNOT_DEMOTE_SELF',
  'CANNOT_DELETE_SELF',
  'USER_ALREADY_EXISTS',
  'EMAIL_ALREADY_USED',
  'EMAIL_REQUIRED',
  'PASSWORD_REQUIRED',
  'PASSWORD_INVALID',
  'SOCIAL_ACCOUNT_TAKEN',
  'PROVIDER_ALREADY_LINKED',
  'PROVIDER_NOT_LINKABLE',
  'LAST_LOGIN_METHOD',
  'SOCIAL_PROVIDER_NOT_CONFIGURED',
];

export function apiRefusalMessage(code: unknown, t: (key: string) => string): string | null {
  return typeof code === 'string' && REFUSAL_CODES.includes(code) ? t(`refusal.${code}`) : null;
}
