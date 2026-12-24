# Algo Wars 3 : codes et graphes

### Pourquoi la version récursive naïve de Fibonacci est-elle si lente ?
Elle **recalcule** sans cesse les mêmes termes, et le nombre d'appels explose.
Pour une séquence, garde les termes précédents et additionne les deux derniers.

### Comment reconnaître un palindrome avec une fonction récursive ?
Compare la première et la dernière lettre. Si elles sont égales, recommence avec le mot **sans ces deux lettres**.
On s'arrête à 0 ou 1 lettre : c'est alors un palindrome.

### Dans un graphe, comment avance un parcours en profondeur ?
Il suit un chemin **jusqu'au bout**, puis revient en arrière pour essayer le suivant.
Il s'écrit bien avec une fonction récursive, ou avec une pile.

### Pourquoi un parcours de graphe retient-il les éléments déjà visités ?
Un graphe peut contenir des **cycles** : A mène à B, qui ramène à A.
Sans cette mémoire, le parcours tourne en rond sans fin. Un arbre n'a pas ce problème.
