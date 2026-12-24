---
name: flashcards
description: Rédige un paquet de flashcards Codama à partir du README d'un kata de coda-katas. À utiliser quand un·e jardinier·e (qui organise les katas) demande « génère les flashcards de <kata> », « crée un paquet pour <kata> » ou « quels katas n'ont pas de cartes ? ».
---

# Générer un paquet de flashcards

1. **Trouve le kata.** L'identifiant est le nom du dossier sans son numéro (`13.gilded-rose` → `gilded-rose`). `npm run build:demo` affiche la liste des katas sans paquet.
2. **Lis son README**, en local dans `coda-katas` si le dépôt est cloné, sinon sur `https://raw.githubusercontent.com/Coda-Dijon/coda-katas/main/<dossier>/README.md`. N'invente aucune règle absente de l'énoncé.
3. **Écris** `data/flashcards/<identifiant>.md`, 12 cartes au maximum. Mieux vaut 4 bonnes cartes que 12 cartes liées à l'énoncé. Modèle : `data/flashcards/gilded-rose.md`.
4. **Vérifie** : `npm run build:demo` échoue avec le fichier et la ligne si le format est cassé.
5. **Rends la main.** Montre le paquet à la personne qui l'a demandé et demande-lui de le relire. Ne commite pas sans son accord.

## Format

```markdown
# Nom du kata

### Une question ?
La réponse, en Markdown.
> 💡 Une astuce facultative, en dernière ligne.

### Une autre question ?
Sa réponse.
```

Vise **moitié code, moitié concepts** : un extrait quand il éclaire l'idée, des mots quand ils suffisent. Varie les langages (Python, TypeScript, Java, PHP, C, Rust, Ruby, C#, SQL, Shell…), sauf si le kata en impose un. Le nom du langage s'affiche tout seul.

Un extrait se place dans la réponse, ou **avec** la question quand il faut le lire pour répondre. Tout ce qui précède une ligne `---` se lit avant de révéler la réponse, et le langage du bloc donne la coloration :

````markdown
### Que vaut `taille` ?
```csharp
string? nom = null;
var taille = nom?.Length ?? 0;
```
---
`0`. `?.` s'arrête sur `null`, puis `??` fournit la valeur de secours.
````

Une seule notion par extrait, 10 lignes au plus. Exécute chaque extrait avant d'écrire sa réponse. Modèles : `data/flashcards/csharp-101-1.md` et `data/flashcards/money-problem.md`.

## Ce qui fait une bonne carte

- **Elle a du sens pour quelqu'un qui n'a jamais lu l'énoncé** : une notion, une technique, un piège réutilisable ailleurs. Les cartes sont aussi mélangées par thématique, sans le kata sous les yeux.
- Pas de règle du jeu, de score, de nom de fonction ni d'exemple propre au kata. Si l'idée est bonne, généralise la question (« En TDD, … », « En SQL, … ») ; sinon, retire la carte.
- Une carte = une idée. La réponse tient en 2 à 4 lignes.
- Une question qui fait réfléchir ou calculer vaut mieux qu'une définition à réciter.
- Si un paquet existe déjà, garde le texte exact des questions conservées : les révisions des étudiant·es y sont attachées.
- Tutoiement, phrases courtes, pas de jargon non expliqué.
