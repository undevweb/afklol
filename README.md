# afklol

Front d'AFKLOL (guides et fiches de champions de League of Legends) : Nuxt 4 + Nuxt UI + Pinia + i18n, SPA statique
servie par nginx (`ssr: false`, `nuxt generate`). Issu de `nuxt-kit-starter-full` ; conventions :
`C:\www\UNDEVWEB\stacks\nuxt.md`. API : `../afklol-api`.

Dépôt : `git@github.com:undevweb/afklol.git` (branches `dev` / `staging` / `main`).

Reprise de l'ancien front Nuxt 3 + Quasar (2023) : la même interface, réécrite en Nuxt UI + Tailwind.

- `/champions[/:key]` — barre de choix, fiche (profil, apparences, sorts, conseils) ; données de `GET /champions`
- `/creators` — créateurs (contenu provisoire) ; `/theory-craft/waves` — ébauche
- Connexion par identifiant et mot de passe, profil, `/admin/users` (hérités du kit). Aucun fournisseur externe câblé.
- Variable publique unique : `NUXT_PUBLIC_API_URL`, **avec** le préfixe et la barre finale
  (`http://localhost:4000/api/v1/`), injectée au build.

## Développer

```bash
pnpm install
pnpm run dev        # http://localhost:3000
pnpm run generate   # build statique dans .output/public
```

## Connexion et comptes

La **connexion par mot de passe est toujours présente** (`/auth/sign`, `/auth/register`, `/auth/forgot-password`,
`/auth/reset-password`, `/auth/confirm-email` : les deux derniers sont les pages que visent les liens des e-mails de
l'API) ; Google/Discord... s'y ajoutent, ils ne la remplacent pas. Depuis `/user/profile`, un compte :

- saisit ou change son **e-mail** (`PUT /me/email` ; le mot de passe actuel est redemandé s'il en a un ; l'adresse reste
  « non confirmée » tant que le lien reçu n'est pas ouvert) ;
- **lie / délie** un fournisseur (« Lier » repart chez le fournisseur et revient sur `/auth/<fournisseur>/callback`, qui
  sait qu'il s'agit d'une liaison grâce à `AuthService.signIn(id, 'link')` ; l'API refuse de délier la dernière façon
  de se connecter). Seuls les fournisseurs câblés dans `app/utils/providers/AuthProviders.ts` ont un bouton.

`/admin/users` (réservée au rôle `ADMIN`, lien dans l'en-tête) liste les comptes avec recherche et pagination, change
leurs rôles et supprime un compte (confirmation). Le **premier** administrateur se crée en ligne de commande, jamais
depuis le navigateur : `pnpm run admin -- create <nom>` dans l'API du kit, ou `infra/scripts/admin.sh` sur le serveur.

Les refus « métier » de l'API (409 `LAST_ADMIN`, `EMAIL_ALREADY_USED`...) sont traduits **une seule fois**, dans
`useCustomApiFetch`, par `app/utils/functions/apiRefusal.ts` : un nouveau code se déclare dans cette table.
Le texte des pages est en français, en dur (le kit n'a que deux clés i18n d'exemple).

## Déployer

Push sur `staging` ou `main` : GitHub Actions construit l'image (`Dockerfile` : Nuxt `generate`
+ nginx), la pousse sur GHCR et redéploie sur le VPS. Variables `NUXT_PUBLIC_*` injectées au
build depuis les secrets d'Environment GitHub (`staging`/`prod`).
