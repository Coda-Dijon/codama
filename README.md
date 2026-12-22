# 🌳 Codama, le dojo des kodama

Un arbre par personne, qui pousse à chaque kata du midi à Coda. Rien n'est noté, et aucune feuille ne tombe.

Site statique généré en TypeScript : les **issues GitHub** servent de base de données, le catalogue vient du README de [coda-katas](https://github.com/Coda-Dijon/coda-katas), et GitHub Pages sert le tout. Même architecture que Codemon.

- **Jouer** : les règles sont dans [`regles.md`](regles.md), affichées sur `/regles/`.
- **Pourquoi c'est fait comme ça** : [`Backlog-Katas.md`](Backlog-Katas.md) et [`designs/`](designs).

## Essayer en local

```bash
npm install
npm run serve        # démo hors ligne avec 12 personnes fictives, http://localhost:3000
npm run serve:real   # les vraies données (sans GITHUB_TOKEN : aucune issue)
npm test
```

## Mise en ligne (une seule fois)

1. Créer le dépôt **public** `Coda-Dijon/codama` et y pousser ce dossier sur `main`. Un autre nom fonctionne aussi : lancer alors `GITHUB_REPOSITORY=owner/nom npm run gen:issue-form` et commiter.
2. Créer les labels : `./scripts/setup-labels.sh Coda-Dijon/codama`. **À faire avant la première déclaration**, sinon elle arrive sans ⏳.
3. *Settings → Pages → Source* : **GitHub Actions**.
4. *Settings → Actions → General → Workflow permissions* : les workflows déclarent leurs droits, « Read repository contents » suffit.
5. Si `main` est protégée, autoriser `github-actions[bot]` à y écrire : il ajoute les nouvelles personnes à `data/participants.json`. Sans cela le site marche quand même, seule la liste n'est pas complétée.
6. Facultatif : *Settings → Social preview*, avec `assets/social-preview.png`.

Donner le rôle **Triage** (ou plus) aux personnes qui valident, et à elles seules.

## Le formateur, au quotidien

| Je veux… | Je fais |
|---|---|
| Programmer une séance | Ajouter une ligne dans `data/sessions.json` (voir plus bas) |
| Clore une séance | Projeter `/seance/` : déroulé et QR code de la prochaine séance |
| Valider | Poser **✅ validé** sur l'issue. Le bot commente, ferme et inscrit la personne si besoin |
| Valider tout un midi | *Issues*, filtrer sur ⏳, tout cocher, puis *Label → ✅ validé* |
| Demander une correction | Commenter, puis poser **🔁 à revoir**. La personne répond « corrigé » et repasse en ⏳ |
| Accorder un badge caché | Poser **🔮 badge caché** en plus de ✅ |
| Annuler une validation | Retirer ✅ de l'issue |
| Refuser | Fermer l'issue sans ✅ |
| Ajouter un prénom, changer une promo | Modifier `data/participants.json` |
| Sortir quelqu'un de la forêt | `"active": false` : sa page et son historique restent |

Le site se reconstruit à chaque action, et chaque nuit.

### Une séance

```json
[
  { "date": "2027-01-14", "kata": "gilded-rose", "constraint": "sans souris", "host": "login-github" },
  { "date": "2027-01-21", "kata": "stringcalculator", "mirror": true }
]
```

- `date` et `kata` sont obligatoires, une séance par jour au plus.
- `kata` : nom du dossier dans coda-katas, sans son numéro.
- `host` : la personne qui anime reçoit un **fruit** quand sa propre déclaration est validée.
- `mirror` : une édition du kata miroir. Le formulaire demande alors le code et les chiffres, pour la comparaison du carnet.

### Un kata

Ajouter un kata au README de coda-katas suffit : il apparaît au build suivant. Puis lancer `npm run gen:issue-form` et commiter, pour qu'il soit dans le formulaire (la CI le rappelle).

`data/katas.json` complète, sans obligation : nom court sur l'arbre, langages, épisodes, badge caché. Si un kata change de titre, garder l'ancien dans `"aliases": ["Ancien titre"]`, sinon ses anciennes déclarations ne sont plus reconnues.

### Des flashcards

Un fichier `data/flashcards/<kata>.md` par paquet, sur le modèle de `gilded-rose.md`. Dans Claude Code : « génère les flashcards de mars-rover ». **Relire avant de commiter.**

## Retirer les données de quelqu'un

1. Supprimer ses issues (*Delete issue*, droit administrateur). C'est définitif.
2. Retirer son entrée de `data/participants.json`, et son login de `host` dans `data/sessions.json`.
3. Dans les issues des autres, retirer son login du champ binôme.
4. Vérifier que *Actions → Forêt* est passé et que sa page répond 404.

L'historique Git garde l'ancienne liste ; le réécrire si la personne le demande.

## Où trouver quoi

| Dossier | Contenu |
|---|---|
| `src/rules.ts` | Les règles du jeu : feuilles, degrés, stades, badges |
| `src/parse/` | Lecture du catalogue, des issues et des flashcards |
| `src/render/` | Pages, arbres et pixel art (SVG) |
| `assets/` | CSS, polices, JavaScript du navigateur |
| `data/` | Séances, participants, métadonnées, flashcards, dessins |
| `scripts/triage.cjs` | Le bot, lancé par `.github/workflows/site.yml` |
| `tests/` | Tests et données fictives (`npm run gen:fixtures`) |

Polices : Lexend et JetBrains Mono, licence SIL OFL (textes dans `assets/fonts/`).
