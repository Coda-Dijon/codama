# Employee Onboarding

### À quoi ressemble un type `Either` ou `Result` ?
À une boîte qui contient **soit** une erreur, **soit** une réussite, jamais les deux.
Pour lire la valeur, il faut traiter les deux cas.

### Quelle différence entre un échec attendu et un bug ?
« Le paiement est refusé » est **attendu** : le métier doit savoir quoi faire.
Un accès à `null` est un bug : personne ne peut le traiter proprement, il faut corriger le code.

### Quatre exceptions différentes deviennent une seule `BusinessException`. Qu'a-t-on perdu ?
La **raison** de l'échec. L'appelant ne peut plus que comparer des messages.
Le jour où quelqu'un reformule un message, tout casse sans erreur de compilation.

### `map` ou `flatMap` : lequel choisir ?
- `map` quand l'étape suivante **réussit toujours**.
- `flatMap` (ou `bind`) quand elle peut **échouer à son tour**.

Avec `map` à la place de `flatMap`, tu obtiens une boîte dans une boîte.

### Pourquoi parle-t-on de « railway oriented programming » ?
On imagine deux **rails** : la réussite et l'échec.
Au premier échec, on change de rail et on file jusqu'au bout sans passer par les étapes restantes.

### Pourquoi une énumération ou des types scellés pour les raisons d'échec ?
Le compilateur peut vérifier que tu as traité **tous les cas**.
Si une nouvelle raison arrive, il te montre les endroits à compléter.

### Une librairie que tu utilises lève des exceptions. Que faire ?
Les attraper **au bord** de ton code et les transformer en erreurs typées.
À l'intérieur, tout le monde parle le même langage.

### Faut-il bannir toutes les exceptions ?
Non. Elles restent adaptées aux situations **imprévues**, celles que l'appelant ne peut pas gérer.
Un résultat typé convient aux échecs qui font partie du métier.
