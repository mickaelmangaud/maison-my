# maison-my

**Maison My** est le site vitrine d’un restaurant vietnamien (bánh mì, bò bún, riz, nouilles). C’est une application **Remix 2 + Vite + React 18 + TypeScript**, stylée en **SCSS modules**, prévue pour **Vercel** (`@vercel/remix`) et aussi empaquetée en **Docker** (port 3000).

## Ce que le site fait

Le layout commun (`Navigation`, `Socials`, `Footer`) entoure ces pages :

| Route | Rôle |
|---|---|
| `/` | Hero vidéo + texte d’accueil + inscription newsletter |
| `/menu` | La carte (pour l’instant surtout un titre) |
| `/histoire` | Histoire du bánh mì et du bò bún |
| `/contact` | Formulaire envoyé par email |
| `/signin` | Connexion OAuth |
| `/account` | Compte, réservé aux utilisateurs connectés |
| `/admin` | Zone admin, visible seulement si le rôle JWT est `admin` |
| `/conditions`, `/privacy` | Pages légales |
| `/auth/callback`, `/auth/auth-code-error` | Retour Supabase Auth |

La navigation est traduite : Accueil, Compte My, La carte, L’histoire, Nous contacter. Le lien admin n’apparaît que pour un admin, dans le menu mobile comme dans la navigation desktop.

## Stack

- **i18n** avec `remix-i18next`. Langues : `fr` (défaut), `en`, `vi`, `de`, `es`, `it`. Les textes sont dans `public/locales/<langue>/*.json`.
- **Supabase** pour l’auth et les profils. Le client serveur lit la session dans les cookies et le rôle dans le JWT (`user_role`).
- **Resend** pour deux choses : l’email du formulaire de contact, et l’ajout d’un contact à une audience newsletter depuis la home.
- **Yarn 4**. Scripts utiles : `yarn dev`, `yarn build`, `yarn lint`, `yarn typecheck`. `yarn emails` lance le preview React Email.

## Variables d’environnement

À mettre dans un fichier `.env` à la racine (ignoré par git). Docker Compose charge ce fichier (`env_file: .env`).

L’application en lit quatre :

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `RESEND_API_KEY`
- `CALLBACK_URL`

`supabase/config.toml` active Google et Facebook. Le CLI Supabase lit alors ces secrets dans le même `.env` :

- `SUPABASE_AUTH_EXTERNAL_GOOGLE_ID`
- `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET`
- `SUPABASE_AUTH_EXTERNAL_GOOGLE_REDIRECT_URI`
- `SUPABASE_AUTH_EXTERNAL_FACEBOOK_ID`
- `SUPABASE_AUTH_EXTERNAL_FACEBOOK_SECRET`
- `SUPABASE_AUTH_EXTERNAL_FACEBOOK_REDIRECT_URI`

Le fichier de config cite aussi `OPENAI_API_KEY`, `SUPABASE_AUTH_SMS_TWILIO_AUTH_TOKEN`, `SUPABASE_AUTH_EXTERNAL_APPLE_SECRET`, `S3_HOST`, `S3_REGION`, `S3_ACCESS_KEY` et `S3_SECRET_KEY`. Ces réglages sont désactivés ou expérimentaux, et l’application ne les lit pas.

## Auth et base

La migration `supabase/migrations/20241206141137_add_user_managment.sql` crée :

- `profiles` (id, email, nom, avatar), créé automatiquement à l’inscription
- `user_roles` (`admin` | `user`) et `role_permissions`
- un hook `custom_access_token_hook` qui injecte `user_role` dans le JWT
- une fonction `authorize()` pour le contrôle d’accès

À l’inscription, le trigger met le rôle `user`. La page `/signin` propose Google et Facebook. Les boutons LinkedIn et Mail appellent encore le handler Facebook.

## État du projet

Le site est une vitrine multilingue avec compte et contact, pas encore un système de commande. Plusieurs écrans sont des coquilles (`/menu`, `/admin`).

**TODO :**

- Socials : Spotify, Twitter, Linkdin, Phone, Magic Link
- add a poster image to the hero video
- check for translations (if they are ok)
- add a title element for each page
- Les éléments `<frame>` ou `<iframe>` n'ont pas de titre
- https://github.com/vercel/next.js/discussions/43921
- add each pageTitle in translations files

## Notes

Pour importer un fichier SCSS dans un autre :

```scss
@use 'my_scss.scss' as *;
```
