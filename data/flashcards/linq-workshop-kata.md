# Manipuler des collections

### Que veut dire « code déclaratif » ?
Décrire **ce que tu veux**, pas comment l'obtenir pas à pas.
```java
var prenoms = personnes.stream()
    .filter(p -> p.age() >= 18)
    .map(p -> p.prenom())
    .toList();
```
« Les prénoms des adultes », au lieu de « crée une liste vide, parcours, teste, ajoute ».

### Filtrer ou projeter : quelle est la différence ?
- **Filtrer** (`Where`, `filter`) garde certains éléments, sans les changer.
- **Projeter** (`Select`, `map`) transforme chaque élément, sans en retirer.

### Tu projettes une liste de 8 personnes vers leurs prénoms. Combien d'éléments à la sortie ?
**`8`**, toujours. Une projection garde le nombre d'éléments.
Pour en avoir moins, il faut filtrer ou dédupliquer.

### Que veut dire « une fonction est une valeur » ?
Tu peux la ranger dans une variable, la passer en paramètre ou la renvoyer.
```python
est_court = lambda mot: len(mot) < 4
list(filter(est_court, ["chat", "âne", "ver"]))  # ['âne', 'ver']
```

### Tu composes « ajouter 1 » puis « doubler ». Que donne `3` ?
```typescript
const ajouter1 = (n: number) => n + 1;
const doubler = (n: number) => n * 2;
const resultat = doubler(ajouter1(3));
```
---
**`8`** : `(3 + 1) × 2`.
Dans l'autre ordre, tu obtiens `7`. La composition dépend de l'ordre.

### Quand utiliser `flatMap` (ou `SelectMany`) plutôt que `map` ?
Quand chaque élément donne **une liste** et que tu veux une seule liste à la fin.
```csharp
string[] phrases = ["le chat", "un chien"];
var mots = phrases.SelectMany(p => p.Split(' '));
// le, chat, un, chien
```
Avec `Select`, tu aurais une liste de listes.

### Que fait `reduce` (ou `Aggregate`) ?
Il combine tous les éléments en **une seule valeur**, en partant d'une valeur de départ.
Une somme, un maximum ou un texte assemblé sont des réductions.

### Que renvoie « tous les éléments vérifient… » sur une liste vide ?
```python
notes = []
print(all(note >= 10 for note in notes))
```
---
**Vrai** : aucun élément ne contredit la condition.
À l'inverse, « au moins un élément vérifie… » (`any`) renvoie faux.
> 💡 Pense à ce cas avant d'écrire `All` ou `every` dans une règle métier.

### Trier puis filtrer, ou filtrer puis trier ?
Filtrer d'abord : il reste **moins d'éléments à trier**.
Le résultat est le même, le travail non.

### Comment aplatir un arbre dont tu ne connais pas la profondeur ?
Avec de la **récursion** : un élément donne lui-même, suivi de tous les descendants de chacun de ses enfants.
Garde le résultat si tu poses plusieurs questions, au lieu de reparcourir l'arbre à chaque requête.
