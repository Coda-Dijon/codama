# Algorithmique Wars

### Quelle est la somme d'une liste vide ?
**`0`**. En partant d'un total à zéro, une boucle qui ne tourne pas donne déjà la bonne réponse.
> 💡 Pas besoin de condition spéciale.

### Qu'est-ce qu'un arbre, en programmation ?
Un élément de départ, la **racine**, qui a des enfants, qui peuvent eux-mêmes avoir des enfants.
Un dossier et ses sous-dossiers, une personne et ses descendants.

### Pourquoi la récursivité va-t-elle bien avec un arbre ?
Chaque enfant est lui-même un **arbre plus petit**.
La fonction qui marche pour la racine marche donc aussi pour chacun de ses enfants.

### Tu empiles R2-D2, C-3PO puis BB-8. Lequel sort en premier ?
**BB-8** : dans une pile, le dernier arrivé est le premier sorti (LIFO).
> 💡 Pense à une pile d'assiettes.

### Pour compter combien de fois chaque mot apparaît, quelle structure choisir ?
Un **dictionnaire** : le mot comme clé, le nombre d'apparitions comme valeur.

### Dans un parcours d'arbre récursif, faut-il tester qu'un élément « n'a pas d'enfant » ?
C'est souvent inutile : parcourir une liste **vide** ne fait rien.
Le cas de base est caché dans la boucle.

### Pourquoi la version récursive naïve de Fibonacci est-elle si lente ?
Elle **recalcule** sans cesse les mêmes termes, et le nombre d'appels explose.
Pour une séquence, garde les termes précédents et additionne les deux derniers.

### Pourquoi un parcours de graphe retient-il les éléments déjà visités ?
Un graphe peut contenir des **cycles** : A mène à B, qui ramène à A.
Sans cette mémoire, le parcours tourne en rond sans fin. Un arbre n'a pas ce problème.

### Comment supprimer les doublons sans comparer chaque nom à tous les autres ?
Avec un **ensemble** (`Set`), qui dit tout de suite si un nom est déjà connu.
Sur 10 000 noms, tu évites des millions de comparaisons.

### Comment reconnaître un palindrome avec une fonction récursive ?
Compare la première et la dernière lettre. Si elles sont égales, recommence avec le mot **sans ces deux lettres**.
On s'arrête à 0 ou 1 lettre : c'est alors un palindrome.
