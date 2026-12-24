# Watermarking de texte

### Que veut dire « déterministe » ?
Les mêmes entrées donnent **toujours** le même résultat.
C'est ce qui permet de refaire un calcul pour le vérifier.

### Un hash vaut `620` et ta liste a 3 éléments. Comment en choisir un ?
Avec le modulo : `620 % 3 = 2`, donc l'élément d'index **`2`**.
```ruby
%w[pierre feuille ciseaux][620 % 3]  # "ciseaux"
```
> 💡 Le modulo donne toujours un index valable : 0, 1 ou 2.

### Pourquoi distinguer « rien trouvé » et « rien à mesurer » ?
```rust
fn taux(trouves: u32, total: u32) -> Option<f64> {
    if total == 0 { return None; }
    Some(trouves as f64 / total as f64)
}
```
---
« Rien trouvé » est un **résultat** : `Some(0.0)`. « Rien à mesurer », `None`, veut dire qu'on ne peut pas conclure.
Et sans ce second cas, un pourcentage diviserait par zéro.

### Un hash additionne les codes des lettres. Quel est son défaut ?
```python
def hacher(mot):
    return sum(ord(lettre) for lettre in mot)
```
---
L'ordre ne compte pas : toutes les **anagrammes**, comme `CODA` et `ADOC`, donnent le même résultat.
Une vraie fonction de hash, comme SHA-256, donne des résultats sans rapport pour deux textes proches.

### Tu rends un détecteur plus strict, avec un seuil plus haut. Que se passe-t-il ?
Moins de fausses alertes, mais plus de vrais cas qui passent **inaperçus**.
Un seuil est un compromis. C'est pour cela qu'on en fait un paramètre.

### L'écriture et la lecture d'un format utilisent la même formule. Comment éviter qu'elles divergent ?
En mettant la formule dans **une seule fonction**, utilisée par les deux.
Puis un test : tout ce qui est écrit peut être relu.
