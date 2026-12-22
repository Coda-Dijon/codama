# Money Problem

### Quelles sont les trois étapes du cycle TDD ?
- **Rouge** : un test qui échoue.
- **Vert** : le code le plus simple qui le fait passer.
- **Refactor** : on améliore, tests toujours verts.

### Que veut dire « obsession des primitives » ?
Représenter un concept métier par un simple nombre ou un simple texte.
Avec un `double` et un `String` séparés, rien n'empêche d'additionner des euros et des dollars.

### Qu'est-ce que la triangulation en TDD ?
Ajouter un **deuxième exemple** pour forcer à généraliser.
Un seul test peut passer avec une valeur en dur ; avec deux exemples différents, il faut le vrai calcul.

### Qu'est-ce qu'un mutant, en mutation testing ?
Une copie de ton code avec une **petite modification** volontaire, comme un `+` devenu `-`.
Si tous les tests restent verts, le mutant a survécu : il manque une vérification.

### Il manque une donnée pour finir un calcul, comme un taux de change. Que renvoyer ?
Pas de total : il faut **dire que c'est impossible**, en nommant la donnée absente.
Renvoyer un total partiel serait pire qu'une erreur.

### Que gagnes-tu à créer un objet `Money` plutôt qu'à manipuler un nombre ?
Le montant et la devise **voyagent ensemble**.
Les règles, comme refuser d'additionner deux devises, vivent à un seul endroit.

### Pourquoi rendre immuable un objet comme `Money` ?
Un montant ne change pas : `5 USD + 5 USD` donne un **nouveau** montant.
Personne ne peut modifier dans ton dos une valeur que tu partages.

### Un test vérifie que « convertir de la devise A vers B, puis de B vers A, redonne le montant de départ. » Quel est le piège ?
Les **arrondis**, et deux taux qui ne sont pas exactement l'inverse l'un de l'autre.
On vérifie donc la propriété avec une petite tolérance.

### Exemple ou propriété : quelle différence dans un test ?
Un test par **exemple** vérifie un cas choisi.
Un test par **propriété** vérifie une règle vraie sur des centaines de cas tirés au hasard, y compris ceux auxquels tu n'as pas pensé.

### Comment remplacer une classe sans tout casser d'un coup ?
Tu fais grandir la nouvelle **à côté** de l'ancienne, tu déplaces les appels un par un, puis tu supprimes l'ancienne.
C'est le *Strangler Pattern*, le « figuier étrangleur ».

### « Functional core, imperative shell » : que met-on dans le cœur, et que met-on dans la coquille ?
- Le **cœur fonctionnel** : les règles, en fonctions pures, faciles à tester.
- La **coquille impérative** : la base de données, le réseau, l'affichage.
