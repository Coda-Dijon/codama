# curl-quests

### À quoi servent `GET`, `POST`, `PUT`, `PATCH` et `DELETE` ?
- `GET` : lire.
- `POST` : créer.
- `PUT` : remplacer entièrement.
- `PATCH` : modifier une partie.
- `DELETE` : supprimer.

### Que t'apprend le premier chiffre d'un code de retour ?
- `2xx` : c'est bon.
- `3xx` : la ressource est ailleurs.
- `4xx` : **ta requête** pose problème.
- `5xx` : **le serveur** pose problème.

### Pourquoi mettre l'URL entre guillemets dans le terminal ?
```bash
curl https://api.exemple.fr/fruits?page=2&tri=prix
```
---
Sans eux, le shell prend le `&` pour « lance en arrière-plan » et **coupe la fin** de l'URL : `tri=prix` disparaît.
Selon le shell, le `?` peut aussi poser problème.

### À quoi sert un en-tête (header) ?
À transporter des **informations sur** la requête ou la réponse : ton identité, le format voulu, la nouvelle adresse d'une page…
```bash
curl -H "Accept: application/json" "https://api.exemple.fr/moi"
```

### Une requête HTTP ne donne pas le résultat attendu. Quel réflexe avoir ?
Lire la réponse **en entier** : le code, les en-têtes, puis le corps.
> 💡 `curl -i` affiche les en-têtes, et `-v` montre aussi ce que tu as envoyé.

### Quelle différence entre `401` et `403` ?
- `401` : le serveur **ne sait pas qui tu es**, ou n'accepte pas ta preuve.
- `403` : il a compris ta demande, mais tu **n'as pas le droit**.

### Pour renommer un produit, tu envoies `PUT` avec seulement `{"name": "Bananas"}`. Quel est le risque ?
`PUT` remplace **toute** la ressource : le prix, absent de ta requête, peut être perdu.
Pour ne changer que le nom, utilise `PATCH` :
```bash
curl -X PATCH "https://api.exemple.fr/produits/3" \
  -H "Content-Type: application/json" \
  -d '{"name": "Bananas"}'
```

### Comment envoyer « pomme verte » dans une URL ?
En **encodant** l'espace : `pomme%20verte` ou `pomme+verte`. Chaque langage a sa fonction :
```javascript
encodeURIComponent("pomme verte"); // "pomme%20verte"
```
> 💡 Avec `curl -G --data-urlencode "nom=pomme verte"`, curl s'en charge.

### Par défaut, que fait curl face à un `301` ?
```text
HTTP/1.1 301 Moved Permanently
Location: https://www.exemple.fr/
```
---
Il affiche la réponse et **s'arrête là**.
L'adresse suivante est dans l'en-tête `Location`, et `-L` lui demande de la suivre.

### Peut-on mettre un secret dans un JWT ?
Non. Il est **signé**, pas chiffré : n'importe qui peut lire son contenu.
```javascript
const [, contenu] = jeton.split(".");
Buffer.from(contenu, "base64url").toString();
```
La signature empêche seulement de le modifier sans que le serveur le voie.

### Une réponse JSON contient un tableau. Que renvoie `jq -r '.[87].token'` ?
Le champ `token` du **88e** élément du tableau, car on compte à partir de 0.
`-r` retire les guillemets, ce qui permet de réutiliser la valeur dans une autre commande.

### Tu envoies du JSON avec `-d` et tu reçois un `415`. Que manque-t-il ?
```bash
curl -d '{"nom": "Kiwi"}' "https://api.exemple.fr/fruits"
```
---
L'en-tête **`Content-Type: application/json`**.
Sans lui, `-d` annonce un formulaire, et le serveur ne reconnaît pas le format.
