# WTF Wars

### En HTTP, que réponds-tu à une lecture, une création et une suppression réussies ?
- Lecture : `200 OK`.
- Création : `201 Created`.
- Suppression : `204 No Content`, ou `200` avec un message.

### De quoi est faite une requête HTTP, ligne par ligne ?
```text
POST /fruits HTTP/1.1
Host: api.exemple.fr
Content-Length: 14

{"nom":"Kiwi"}
```
---
1. La première ligne : verbe, chemin, version.
2. Les **en-têtes**.
3. Une **ligne vide**.
4. Le corps, s'il y en a un.

### Que reçoit un serveur sur une connexion TCP ?
Un **flux d'octets**, pas une requête. Rien ne garantit qu'elle arrive en un seul morceau : il faut accumuler.
```javascript
let recu = Buffer.alloc(0);
socket.on("data", (morceau) => {
  recu = Buffer.concat([recu, morceau]);
});
```

### Tu lis une requête HTTP octet par octet. Comment sais-tu que les en-têtes sont complets ?
Quand tu rencontres une **ligne vide**, soit `\r\n\r\n` dans le flux.
```c
if (strstr(recu, "\r\n\r\n") == NULL) {
    continue; // pas encore complet : attendre la suite
}
```

### Comment un serveur sait-il que le corps d'une requête HTTP est complet ?
Grâce à l'en-tête **`Content-Length`**, qui annonce sa taille.
S'il répond dès la fin des en-têtes, un gros JSON peut arriver tronqué.

### « Supprimé » fait 8 caractères. Que mets-tu dans `Content-Length` ?
**`9`** : la taille est en **octets**, et `é` en prend deux en UTF-8.
```python
len("Supprimé")           # 8 caractères
len("Supprimé".encode())  # 9 octets
```
> 💡 En JavaScript, c'est `Buffer.byteLength` au lieu de `length`.

### Que se passe-t-il si une API renvoie `500` quand tout va bien ?
Les outils croient à une panne : les clients **réessaient**, la supervision alerte.
Un code de retour s'adresse d'abord à des programmes.

### Certains éléments ne doivent jamais être supprimés. Où mettre cette règle dans une API ?
Dans le **métier**, pas dans l'analyse de la requête.
Elle doit tenir même si la suppression arrive un jour par un autre chemin que HTTP.

### Le code HTTP `418` existe-t-il vraiment ?
Il vient d'un poisson d'avril, la **RFC 2324** de 1998, sur un protocole pour cafetières.
Beaucoup d'outils le connaissent, mais ce n'est pas un code à utiliser en production.
