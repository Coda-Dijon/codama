# Employee Onboarding

### À quoi ressemble un type `Either` ou `Result` ?
À une boîte qui contient **soit** une erreur, **soit** une réussite, jamais les deux.
```typescript
type Result<T> =
  | { ok: true; valeur: T }
  | { ok: false; erreur: string };
```
Pour lire `valeur`, il faut d'abord vérifier `ok`.

### Quelle différence entre un échec attendu et un bug ?
« Le paiement est refusé » est **attendu** : le métier doit savoir quoi faire.
Un accès à `null` est un bug : personne ne peut le traiter proprement, il faut corriger le code.

### Quatre exceptions différentes deviennent une seule `BusinessException`. Qu'a-t-on perdu ?
```java
catch (BusinessException e) {
    if (e.getMessage().equals("Email déjà pris")) {
        proposerUnAutreEmail();
    }
}
```
---
La **raison** de l'échec. L'appelant ne peut plus que comparer des messages.
Le jour où quelqu'un reformule un message, tout casse sans erreur de compilation.

### `map` ou `flatMap` : lequel choisir ?
- `map` quand l'étape suivante **réussit toujours**.
- `flatMap` (ou `bind`) quand elle peut **échouer à son tour**.

```java
Optional.of("Zoé").map(this::chercherAge);     // Optional[Optional[20]]
Optional.of("Zoé").flatMap(this::chercherAge); // Optional[20]
```

### Pourquoi parle-t-on de « railway oriented programming » ?
On imagine deux **rails** : la réussite et l'échec.
Au premier échec, on change de rail et on file jusqu'au bout sans passer par les étapes restantes.

### Pourquoi une énumération ou des types scellés pour les raisons d'échec ?
```rust
enum Refus { EmailPris, QuotaAtteint }

fn message(refus: Refus) -> &'static str {
    match refus {
        Refus::EmailPris => "Choisis un autre email",
    }
}
```
---
Le compilateur vérifie que tu as traité **tous les cas** : ce code ne compile pas, il manque `QuotaAtteint`.
Si une nouvelle raison arrive, il te montre les endroits à compléter.

### Une librairie que tu utilises lève des exceptions. Que faire ?
Les attraper **au bord** de ton code et les transformer en erreurs typées.
```php
try {
    return json_decode($texte, flags: JSON_THROW_ON_ERROR);
} catch (JsonException) {
    return Erreur::JsonInvalide;
}
```
À l'intérieur, tout le monde parle le même langage.

### Faut-il bannir toutes les exceptions ?
Non. Elles restent adaptées aux situations **imprévues**, celles que l'appelant ne peut pas gérer.
Un résultat typé convient aux échecs qui font partie du métier.
