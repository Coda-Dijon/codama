# L'Élevage de Zombies

### Qu'est-ce que la réflexion ?
La capacité d'un programme à **inspecter sa propre structure** pendant l'exécution : les champs d'un objet, leurs types, leurs annotations.
```java
for (var champ : objet.getClass().getDeclaredFields()) {
    IO.println(champ.getName());
}
```
Ce code marche pour n'importe quel objet, sans connaître sa classe à l'avance.

### Sérialiser, désérialiser : de quoi parle-t-on ?
- **Sérialiser** : transformer un objet en texte, ici du JSON.
- **Désérialiser** : refaire un objet à partir du texte.

### Une annotation comme `@JsonIgnore` fait-elle quelque chose toute seule ?
```java
class Compte {
    String email;
    @JsonIgnore String motDePasse;
}
```
---
Non. C'est une **étiquette** posée sur un champ.
Il ne se passe rien tant qu'un code ne vient pas la lire.

### Comment vérifier qu'un code générique l'est vraiment ?
Essaie-le sur une **classe créée exprès** pour le test.
S'il faut modifier le code pour qu'elle passe, il n'est pas générique.

### Comment écrire en JSON le texte `Il dit "grrr"` ?
En **échappant** les guillemets : `"Il dit \"grrr\""`. Même chose pour la barre oblique inverse et le retour à la ligne.
```php
echo json_encode('Il dit "grrr"'); // "Il dit \"grrr\""
```

### Pourquoi un sérialiseur JSON est-il récursif ?
Un champ peut contenir un **objet**, ou une liste d'objets, qui ont eux-mêmes des champs.
La même fonction traite chaque niveau, jusqu'aux valeurs simples.

### Pourquoi les librairies JSON demandent-elles souvent un constructeur sans argument ?
Elles créent d'abord un objet **vide**, puis remplissent ses champs un par un.
Elles ne peuvent pas deviner quoi passer à un constructeur qui a des paramètres.

### En désérialisant du JSON, une clé absente et une clé à `null`, est-ce pareil ?
```javascript
const a = JSON.parse('{}');
const b = JSON.parse('{"nom": null}');
console.log("nom" in a, "nom" in b);
```
---
Non, ce code affiche `false true`.
- **Absente** : le champ garde sa valeur par défaut.
- **Présente** à `null` : on a une valeur, « rien », à convertir vers le type du champ.

Ce sont deux cas différents, donc deux tests.

### En lisant du JSON, pourquoi accepter `3` pour un champ décimal, mais refuser `2.5` pour un entier ?
`3` devient `3.0` **sans rien perdre**. Dans l'autre sens, on jette une partie de la valeur en silence :
```csharp
double prix = 3;           // 3.0
int quantite = (int)2.5;   // 2 : la moitié a disparu
```

### Un objet contient une référence vers lui-même. Que fait un sérialiseur récursif ?
```javascript
const chef = { nom: "Zoé" };
chef.superieur = chef;
```
---
Il tourne en rond jusqu'au **dépassement de pile**.
Il faut retenir les objets en cours de traitement et s'arrêter avec une erreur claire, comme le fait `JSON.stringify`.

### L'aller-retour `deserialize(serialize(o))` passe. Le JSON est-il forcément bon ?
Non : deux erreurs **symétriques** s'annulent, comme une clé mal écrite des deux côtés.
Garde aussi un test qui compare le texte exact.

### Quel est le prix de la réflexion ?
Elle est plus **lente** qu'un accès direct, et le compilateur ne vérifie plus rien : les erreurs arrivent à l'exécution.
Les librairies gardent en mémoire la structure de chaque classe pour limiter le coût.
