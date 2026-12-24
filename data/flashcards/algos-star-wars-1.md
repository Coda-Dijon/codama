# Algo Wars 1 : sommes et arbres

### Quelle est la somme d'une liste vide ?
**`0`**. En partant d'un total à zéro, une boucle qui ne tourne pas donne déjà la bonne réponse.
> 💡 Pas besoin de condition spéciale.

### Qu'est-ce qu'un arbre, en programmation ?
Un élément de départ, la **racine**, qui a des enfants, qui peuvent eux-mêmes avoir des enfants.
Un dossier et ses sous-dossiers, une personne et ses descendants.

### Pourquoi la récursivité va-t-elle bien avec un arbre ?
Chaque enfant est lui-même un **arbre plus petit**.
La fonction qui marche pour la racine marche donc aussi pour chacun de ses enfants.

### Dans un parcours d'arbre récursif, faut-il tester qu'un élément « n'a pas d'enfant » ?
C'est souvent inutile : parcourir une liste **vide** ne fait rien.
Le cas de base est caché dans la boucle.
