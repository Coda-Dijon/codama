---
name: flashcards
description: Rédige un paquet de flashcards Codama à partir du README d'un kata de coda-katas. À utiliser quand le formateur demande « génère les flashcards de <kata> », « crée un paquet pour <kata> » ou « quels katas n'ont pas de cartes ? ».
---

# Générer un paquet de flashcards

1. **Trouve le kata.** L'identifiant est le nom du dossier sans son numéro (`13.gilded-rose` → `gilded-rose`). `npm run build:demo` affiche la liste des katas sans paquet.
2. **Lis son README**, en local dans `coda-katas` si le dépôt est cloné, sinon sur `https://raw.githubusercontent.com/Coda-Dijon/coda-katas/main/<dossier>/README.md`. N'invente aucune règle absente de l'énoncé.
3. **Écris** `data/flashcards/<identifiant>.md`, 8 à 12 cartes réparties entre les deux sections. Modèle : `data/flashcards/gilded-rose.md`.
4. **Vérifie** : `npm run build:demo` échoue avec le fichier et la ligne si le format est cassé.
5. **Rends la main.** Montre le paquet au formateur et demande-lui de le relire. Ne commite pas sans son accord.

## Format

```markdown
# Nom du kata

## Avant

### Une question ?
La réponse, en Markdown.
> 💡 Une astuce facultative, en dernière ligne.

## Après

### Une autre question ?
Sa réponse.
```

## Ce qui fait une bonne carte

- **Avant** prépare les notions utiles **sans dévoiler la solution** : vocabulaire, technique, cas limites à repérer.
- **Après** consolide : pourquoi ce design, quel piège, comment transposer ailleurs.
- Une carte = une idée. La réponse tient en 2 à 4 lignes.
- Une question qui fait réfléchir ou calculer vaut mieux qu'une définition à réciter.
- Si un paquet existe déjà, garde le texte exact des questions conservées : les révisions des étudiant·es y sont attachées.
- Tutoiement, phrases courtes, pas de jargon non expliqué.
