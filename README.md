# Codama, le dojo des kodama

[![CI](https://github.com/Coda-Dijon/codama/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Coda-Dijon/codama/actions/workflows/ci.yml)
[![Forêt, mise en ligne du site](https://github.com/Coda-Dijon/codama/actions/workflows/site.yml/badge.svg?branch=main)](https://github.com/Coda-Dijon/codama/actions/workflows/site.yml)
[![Made with Claude](https://img.shields.io/badge/Made%20with-Claude-D97757?logo=claude&logoColor=white)](https://claude.com/claude-code)

[![Codama, « C'est en pratiquant qu'on grandit » : de nuit, un grand bonsaï en pixel art dont chaque branche est une thématique de katas, avec son animal. À son pied, les 8 niveaux du kodama, de la graine à l'arbre ancien. Une feuille pour un premier kata, une fleur pour un kata refait, un fruit pour un kata animé, et des badges.](.github/cover.png)](https://coda-dijon.github.io/codama/)

Un arbre par personne, qui pousse à chaque kata du midi à Coda. Rien n'est noté, et aucune feuille ne tombe.

Site statique généré en TypeScript : les **issues GitHub** servent de base de données, le catalogue vient du README de [coda-katas](https://github.com/Coda-Dijon/coda-katas), et GitHub Pages sert le tout. Même architecture que Codemon.

- **Jouer** : les règles sont dans [`regles.md`](regles.md), affichées sur `/regles/`.
- **Pourquoi c'est fait comme ça** : [`Backlog-Katas.md`](Backlog-Katas.md).

## Essayer en local

```bash
npm install
npm run serve        # démo hors ligne avec 12 personnes fictives, http://localhost:3000
npm run serve:real   # les vraies données (sans GITHUB_TOKEN : aucune issue)
npm test
npx playwright install chromium   # une seule fois
npm run test:a11y                 # accessibilité, dans un vrai navigateur
```

## Accessibilité (RGAA)

`npm run test:a11y` construit la démo puis, avec Playwright et axe :

- passe les règles RGAA 4 d'axe sur **toutes les pages, dans les trois thèmes**, et cite le critère en cas d'échec ;
- vérifie ce qu'axe ne voit pas : parcours au clavier, focus visible, zoom à 320 px, texte espacé, contrastes sur les arbres.

La CI le lance à chaque push. **Des tests verts ne valent pas une déclaration de conformité** : une partie des critères RGAA se juge à la main (pertinence des alternatives, lecteur d'écran, etc.).

## Écoconception (RGESN)

- **Rien ne vient d'ailleurs** : ni traceur, ni police ou script tiers. Le badge EcoIndex du pied de page est du HTML ; sa note, celle de la dernière mesure de l'accueil, est lue à la construction du site.
- **Peu à charger** : polices réduites aux graisses utilisées (400 à 700), dessins tracés par leur contour, cartes de révision chargées une thématique à la fois, quand on l'ouvre.
- **Peu à reconstruire** : un commentaire qui ne dit pas « corrigé », le README ou les tests ne relancent pas la mise en ligne.
- **Un budget par page**, vérifié par `npm run test:a11y` (`tests/a11y/sobriete.a11y.ts`) : 7 requêtes, 75 Ko compressés, 600 éléments.
- **Un EcoIndex par page** : à chaque push, le job `ecoindex` de la CI mesure toutes les pages de la démo avec [greenit-analysis-action](https://github.com/ythirion/greenit-analysis-action). Il échoue si l'une passe sous 45. Le rapport, page par page, est l'artefact `rapport-ecoindex` de l'exécution : ouvrir `results.html`.

Les scores de ce rapport sont plus bas que la note d'ecoindex.fr : l'outil compte aussi chaque élément à l'intérieur des dessins SVG, et nos arbres en ont beaucoup.

Pour mettre à jour la note du badge en pied de page, mesurer l'adresse du site sur [ecoindex.fr](https://www.ecoindex.fr) : elle apparaît sur le site à la construction suivante, au plus tard la nuit d'après. Tant qu'il n'y a pas de mesure, le badge affiche « ? ».

## Les jardinier·es, au quotidien

| Je veux… | Je fais |
|---|---|
| Valider | Poser **✅ validé** sur l'issue. Le bot commente, ferme et inscrit la personne si besoin |
| Valider tout un midi | *Issues*, filtrer sur ⏳, tout cocher, puis *Label → ✅ validé* |
| Déclarer pour tout un groupe | *Issues → New issue → Kata du midi (jardinier·es)*, un login par ligne. Relire le résumé du bot, puis poser ✅ |
| Demander une correction | Commenter, puis poser **🔁 à revoir**. La personne répond « corrigé » et repasse en ⏳ |
| Annuler une validation | Retirer ✅ de l'issue |
| Refuser | Fermer l'issue sans ✅ |
| Inscrire quelqu'un, ajouter un prénom | Modifier `data/participants.json` |
| Sortir quelqu'un de la forêt | `"active": false` : sa page et son historique restent. Inutile pour un départ : après 4 mois sans kata, la personne quitte d'elle-même la vue « Actifs » |

Le site se reconstruit à chaque action, et chaque nuit.

### Une déclaration pour tout un groupe

Les personnes listées n'ont rien à faire : leurs arbres poussent, et les nouvelles sont inscrites. **Les prévenir avant**, car tout est public.

- Seule l'issue d'un·e jardinier·e compte pour un groupe : le bot y pose « 👥 groupe ». Ne pas poser ce label à la main sur l'issue d'un étudiant, qui pourrait ensuite en changer la liste.
- Retirer ✅ annule le kata pour tout le groupe.
- Si quelqu'un déclare aussi ce kata le même jour, il compte une fois et sa phrase est gardée. Un autre jour, il compte comme un kata refait.

### Le badge de profil GitHub

Chaque personne a une image `/arbre/<login>/badge.svg` (niveau, katas, branches), redessinée à chaque construction du site. Le thème se choisit avec le nom du fichier : `badge.svg` (Nuit), `badge-couchant.svg` ou `badge-sakura.svg`. Le code à coller est en bas de sa page « Mes badges ». GitHub garde les images en cache : une progression peut y apparaître avec un peu de retard.

Les jardinier·es ont le leur, avec ou sans arbre : taper « jardinier » au clavier n'importe où sur le site, ou ouvrir `/jardinier/`. Aucun lien n'y mène, mais la page est publique et le badge est le même pour tout le monde. Tous les thèmes y sont proposés, même Cartouche et Codadvent, sans rien avoir à débloquer.

### Le calendrier de l'Avent

Une seule déclaration couvre plusieurs chapitres, même après coup. Elle se valide comme un kata, avec ✅. Plusieurs déclarations s'additionnent. Si l'auteur change ses cases après la validation, le bot la remet en attente ; d'ici là, ses chapitres ne comptent plus.

Les éditions sont dans `data/avent.json` : adresse, date limite (`until`), titre et thème de chaque chapitre. Chacune a sa carte dans « Les katas », sa page `/katas/avent-2026/` et ses flashcards, dans `data/flashcards/avent-2026.md`. Après cette date, l'invitation disparaît du site et le bot refuse les nouvelles déclarations. Le formulaire, lui, reste visible sur GitHub : pour le retirer, supprimer `.github/ISSUE_TEMPLATE/avent-2026.yml` et ne plus le générer dans `src/gen-issue-form.ts`. **Garder l'édition dans `data/avent.json`**, sinon ses chapitres disparaissent des arbres.

Pour une nouvelle année : ajouter une édition, lancer `npm run gen:issue-form`, puis adapter `regles.md`.

Finir les chapitres 1 à 24 débloque le thème Codadvent, sur l'appareil où la personne a retenu son arbre, et l'image `/arbre/<login>/badge-codadvent.svg`, qui n'existe que pour les finishers. Ses spores s'arrêtent avec un bouton en bas de page, et n'apparaissent pas si le système demande moins d'animations.

### Une branche

Une branche est un titre `##` du README de coda-katas, habillé dans `data/branches.json` : nom, animal (un motif de `data/sprites.json`), badges, et `short`, le nom court affiché sur l'arbre. Il lui faut aussi un indice et une réplique dans `data/cache-cache.json`, et une cachette dans une page. **Pousser d'abord coda-katas, puis ce dépôt** : la construction s'arrête si l'un connaît une branche que l'autre ignore. Le site déjà en ligne, lui, ne bouge pas.

### Un kata

Ajouter un kata au README de coda-katas suffit : il apparaît au build suivant. Puis lancer `npm run gen:issue-form` et commiter, pour qu'il soit dans le formulaire (la CI le rappelle).

Chaque kata a sa page, `/katas/<kata>/` : sa description et ses flashcards. La description (une ou deux phrases, sans dévoiler la solution) s'écrit dans `data/katas.json` ; le build signale celles qui manquent.

`data/katas.json` complète aussi, sans obligation : nom court sur l'arbre, langages et épisodes. Un kata absent du catalogue se déclare quand même : « Autre kata (hors catalogue) », avec son nom et sa catégorie. Il pousse sur la branche choisie, sans page ni flashcards. S'il manque le nom ou la catégorie, le bot le dit et refuse ✅. Si ce kata entre ensuite dans coda-katas sous le même nom, ses déclarations le suivent.

Un ensemble trop grand pour un seul kata se découpe avec `split`, toujours dans `data/katas.json` : « Avengers: CDays » et « Algorithmique Wars » donnent ainsi 3 katas chacun, et « C# 101 » 6 katas, un par séance, avec leur page (`/katas/algos-avengers-1/`), leurs cartes et leur bourgeon. Le README de coda-katas ne change pas. Dans une déclaration, c'est le numéro d'épisode qui décide de la partie. Un nouvel épisode s'ajoute à la main dans sa partie.

Si un kata change de titre, garder l'ancien dans `"aliases": ["Ancien titre"]`, sinon ses anciennes déclarations ne sont plus reconnues.

### Des flashcards

Un fichier `data/flashcards/<kata>.md` par paquet, sur le modèle de `gilded-rose.md`. Dans Claude Code : « génère les flashcards de mars-rover ». **Relire avant de commiter.**

Pour montrer un bout de code avec la question, l'écrire sous elle puis fermer par une ligne `---` : le reste est la réponse (modèle : `csharp-101-1.md`). La coloration se fait à la construction, avec le langage du bloc (```` ```csharp ````) : aucun script à charger.

Les cartes d'un kata se révisent sur sa page. La page `/flashcards/` les regroupe toutes par thématique (`/flashcards/#sql` ouvre directement SQL).

## Retirer les données de quelqu'un

1. Supprimer ses issues (*Delete issue*, droit administrateur). C'est définitif.
2. Retirer son entrée de `data/participants.json`.
3. Dans les issues des autres, retirer son login du champ binôme et des listes de groupe.
4. Vérifier que *Actions → Forêt* est passé et que sa page répond 404.

L'historique Git garde l'ancienne liste ; le réécrire si la personne le demande.

## Où trouver quoi

| Dossier | Contenu |
|---|---|
| `src/rules.ts` | Les règles du jeu : feuilles, degrés, niveaux, badges |
| `src/parse/` | Lecture du catalogue, des issues et des flashcards |
| `src/render/` | Pages, arbres et pixel art (SVG) |
| `assets/` | CSS, polices, JavaScript du navigateur |
| `data/` | Participants, métadonnées, flashcards, dessins |
| `data/avent.json` | Les éditions du calendrier de l'Avent |
| `data/visite.json` | Les étapes de la visite guidée de l'accueil (driver.js) |
| `scripts/triage.cjs` | Le bot, lancé par `.github/workflows/site.yml` |
| `tests/` | Tests et données fictives (`npm run gen:fixtures`), accessibilité dans `tests/a11y/` |

## Licence

[MIT](LICENSE), sauf les polices Lexend et JetBrains Mono, sous licence SIL OFL (textes dans `assets/fonts/`).
