# Démasquer l'elfe malveillant

### Par quoi commencer face à une base inconnue ?
Lister les tables, **compter** leurs lignes et en afficher quelques-unes.
Tu sauras ce que chaque colonne contient vraiment, avant de chercher quoi que ce soit.

### À quoi sert `GROUP BY` ?
À **regrouper** les lignes qui partagent une valeur, pour calculer une donnée par groupe.
Par exemple, le nombre de commandes par statut avec `COUNT(*)`.

### Quelle est la différence entre `WHERE` et `HAVING` ?
`WHERE` filtre les **lignes**, avant le regroupement.
`HAVING` filtre les **groupes**, après. « Les adresses IP utilisées par plus d'un compte » demande un `HAVING`.

### Comment chercher un mot à l'intérieur d'un texte ?
Avec `LIKE` et le joker `%`, qui remplace n'importe quelle suite de caractères.
`details LIKE '%missing%'` trouve le mot où qu'il soit.

### En SQL, comment relier deux événements qui n'ont pas exactement la même heure ?
Avec une **tolérance** : l'écart entre les deux dates doit être inférieur à deux minutes, par exemple.
En SQLite, `strftime('%s', date)` donne des secondes, faciles à soustraire.

### Plusieurs comptes utilisent la même adresse IP. Est-ce forcément une fraude ?
Non : un **poste partagé** ou une même box donnent le même résultat.
Croise avec l'appareil, le lieu et l'heure avant d'accuser quelqu'un.

### Comment limiter les abus sur les comptes internes d'une entreprise ?
Des comptes **personnels**, des droits limités au strict nécessaire et une alerte sur les actions inhabituelles.
> 💡 Un journal d'accès ne sert que si quelqu'un le regarde.
