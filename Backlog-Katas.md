# Backlog · Codama, les katas du midi

Backlog d'un système qui accompagne les **Code Katas du midi** à Coda, adapté de celui de Codémon. L'évaluation, la capture de créatures et le classement disparaissent. Une épopée **Progression** et une épopée **Badges** les remplacent.

« Codama » est un nom de travail : Coda + *kodama*, l'esprit qui habite les arbres dans le folklore japonais.

- **Priorité** : `MVP` = indispensable à la première version en ligne · `V2` = apporte beaucoup, à faire ensuite · `Bonus` = confort ou habillage.
- **Origine** : ♻️ repris de Codémon · 🔧 adapté de Codémon · 🌱 nouveau.

---

## Sommaire

1. [Vision et principes](#1-vision-et-principes)
2. [Acteurs](#2-acteurs)
3. [Règles du jeu](#3-règles-du-jeu)
4. [Épopées et user stories](#4-épopées-et-user-stories)
   - [E1 · Catalogue de katas](#e1--catalogue-de-katas)
   - [E2 · Séance du midi](#e2--séance-du-midi)
   - [E3 · Progression](#e3--progression)
   - [E4 · Badges](#e4--badges)
   - [E5 · Forêt de la promo](#e5--forêt-de-la-promo)
   - [E6 · Animation et tirage au sort](#e6--animation-et-tirage-au-sort)
   - [E7 · Identité visuelle et accessibilité](#e7--identité-visuelle-et-accessibilité)
   - [E8 · Build, déploiement et qualité](#e8--build-déploiement-et-qualité)
   - [E9 · Inscription](#e9--inscription)
   - [E10 · Flashcards](#e10--flashcards)
5. [Catalogue de badges](#5-catalogue-de-badges)
6. [Modèle de données](#6-modèle-de-données)
7. [Mise en route par étapes](#7-mise-en-route-par-étapes)
8. [Ce qui change par rapport à Codémon](#8-ce-qui-change-par-rapport-à-codémon)
9. [Décisions prises](#9-décisions-prises)

---

## 1. Vision et principes

**Problème** : les katas du midi sont courts, sur la base du volontariat, et chacun vient quand il peut. Les étudiant·es progressent sans s'en rendre compte, car rien ne garde la trace de leurs débuts.

**Réponse** : chaque participant·e a un **arbre**. Chaque thématique de katas est une branche, chaque séance fait pousser quelque chose dessus. **En plus de l'arbre**, chacun·e collectionne des **badges**. Plusieurs fois par an, un même **kata miroir** permet de comparer son code d'aujourd'hui à celui d'hier.

| Principe | Conséquence |
|---|---|
| **On se compare à soi-même** | Pas de classement individuel, pas de points. |
| **L'arbre ne perd jamais de feuille** | Une absence ne coûte rien. Aucune série de présences à maintenir. |
| **Refaire vaut autant que découvrir** | Refaire un kata autrement donne une fleur, pas un doublon ignoré. |
| **Transmettre est le plus haut degré** | On termine une branche en animant, pas en accumulant. |
| **Rien n'est noté** | Aucun lien avec une note ou un bulletin. |
| **Le formateur valide** | Chaque demande est une issue GitHub. Rien ne pousse sur l'arbre sans son accord. |
| **Architecture de Codémon** | Site statique GitHub Pages, issues comme base de données, contenu en Markdown. |
| **Tout est public, et c'est annoncé** | Décision prise : dépôt et site publics, sans connexion. Arbres, badges, binômes et phrases sont visibles de tous. |

---

## 2. Acteurs

| Acteur | Ce qu'il fait |
|---|---|
| **Participant·e** | Vient à une séance, déclare ce qu'il ou elle a fait, regarde son arbre pousser. |
| **Animateur·rice du jour** | Étudiant·e ou formateur qui présente le kata et anime la clôture. |
| **Formateur** | Programme les séances, **valide chaque demande**, demande des corrections, inscrit les participant·es, publie les flashcards. |
| **Bot** | Applique les suites d'une validation (labels, commentaire, fermeture), attribue les badges, reconstruit et déploie le site. Ne valide jamais seul. |

---

## 3. Règles du jeu

### Ce qui pousse sur une branche

| Élément | Quand | Exemple |
|---|---|---|
| 🍃 **Feuille** (un nouveau rameau) | Un kata travaillé pour la première fois | Goat Numeral en C |
| 🌸 **Fleur** (sur le rameau du kata) | Un kata **refait autrement** : autre langage, nouvelle contrainte, ou au moins 2 mois plus tard | Goat Numeral en Java |
| 🍎 **Fruit** (sur le rameau du kata) | Un kata **animé** pour les autres | Animer CodaBuzz |

- Une séance donne un seul élément, le plus élevé des trois.
- Un kata fait **en dehors du midi** compte aussi, comme une séance. Seul le fruit demande d'avoir animé une séance.
- Un kata n'a pas besoin d'être terminé : c'est le temps de pratique qui compte.
- Pour un kata à épisodes ou à étapes (Algorithmique Wars, Avengers, Money Problem, Bouchonnois), chaque nouvel épisode donne une feuille. Seul un épisode déjà travaillé peut fleurir.

### Les trois degrés d'une branche

| Degré | Condition |
|---|---|
| **1 · Découvrir** | 1 séance dans la thématique |
| **2 · Pratiquer** | 3 séances dans la thématique, dont au moins 1 fleur |
| **3 · Transmettre** | Degré 2 atteint, et au moins 1 fruit dans la thématique |

Ces degrés s'inspirent du *Shu-Ha-Ri* des arts martiaux : suivre la règle, s'en affranchir, puis la dépasser. Les conditions sont atteignables sur toutes les branches, y compris celles qui n'ont que 3 katas.

### Les stades de l'arbre

| Stade | Condition | À partir de |
|---|---|---|
| Graine | Inscription | 0 séance |
| Pousse | Première séance | 1 séance |
| Arbuste | 3 branches ouvertes | 3 séances |
| Arbre | 3 branches au degré Pratiquer | 9 séances |
| Grand arbre | Stade Arbre et 1 branche au degré Transmettre | 9 à 10 séances |

Avec une séance par semaine, le stade Arbre demande environ un semestre d'assiduité partielle.

### Le kata miroir

Toute la promo refait le **même kata, dans le même temps**, trois fois dans l'année. Le site affiche ensuite les versions **côte à côte**.

- **Kata proposé** : String Calculator. Ses extensions s'enchaînent dans un ordre imposé, ce qui donne une mesure simple : « jusqu'où je suis allé·e ». Une base existe en C et en PHP.
- **Durée** : 40 minutes de code, identiques à chaque édition, pour tenir dans une séance d'environ 1 h.
- **Ce qu'on compare** : règles atteintes, nombre de tests, nombre de commits, langage, et surtout le code lui-même.
- **Ce qu'on demande** : une phrase, « Qu'est-ce que je ne ferais plus aujourd'hui ? ».
- **Ce qu'on ne fait pas** : afficher l'écart entre deux personnes.

---

## 4. Épopées et user stories

### E1 · Catalogue de katas

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| KA-01 | En tant que formateur, je n'écris le catalogue **qu'une seule fois**. | Les thématiques et les katas sont lus dans le `README.md` de `coda-katas` : un titre `##` = une branche, un lien = un kata. « Autres sources » est exclu. Le build échoue proprement si le format est cassé. | MVP | 🔧 CT-01 |
| KA-02 | En tant que formateur, je **renumérote** les dossiers sans casser l'historique. | L'identifiant d'un kata est son nom sans le numéro (`mars-rover`, pas `08.mars-rover`). Un avertissement signale toute déclaration dont le kata est introuvable. | MVP | 🔧 CT-06 |
| KA-03 | En tant que formateur, je complète un kata avec des **métadonnées**. | Fichier JSON séparé : langages disponibles, épisodes ou étapes, badge propre au kata. Un kata sans métadonnées reste utilisable. | V2 | 🔧 CT-04 |
| KA-04 | En tant que participant·e, je parcours les katas **par branche**. | Une page par thématique : katas, langages, et ce que j'ai déjà fait. | V2 | 🔧 AN-04 |
| KA-05 | En tant que formateur, je propose une **contrainte du jour**. | Tirée d'une liste : sans `else`, sans boucle, sans souris, baby steps de 2 minutes… Sert à faire fleurir un kata déjà connu. | V2 | 🔧 CT-05 |

### E2 · Séance du midi

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| SE-01 | En tant que formateur, je **programme** une séance. | Date, kata, contrainte facultative et animateur·rice dans un fichier JSON. | MVP | 🌱 |
| SE-02 | En tant que participant·e, je vois la **prochaine séance** en page d'accueil. | Date, kata, branche, animateur·rice. | MVP | 🔧 LI-04 |
| SE-03 | En tant que participant·e, je déclare ma séance en **moins d'une minute**. | Un QR code projeté à la clôture ouvre un formulaire d'issue avec la séance et le kata préremplis. Restent à indiquer : le langage, le binôme et, facultatifs, un lien vers le code, les gestes pratiqués et une phrase. | MVP | 🔧 DV-01, DV-02 |
| SE-04 | En tant que participant·e, je note **une chose apprise**. | Une phrase facultative. Le formulaire rappelle qu'elle est publique. | MVP | 🌱 |
| SE-05 | En tant que formateur, je **valide** une demande d'un geste. | Label ✅ sur l'issue : le bot retire ⏳ et 🔁, commente et ferme l'issue. L'arbre et les badges se mettent à jour au build suivant. | MVP | ♻️ AR-01 |
| SE-08 | En tant que formateur, je **demande une correction**. | Commentaire de retour, puis label 🔁. L'étudiant·e répond « corrigé » et la demande repasse en ⏳, sans nouvelle issue. | MVP | ♻️ AR-02, DV-04 |
| SE-09 | En tant que système, seul le formateur peut poser ✅ ou 🔁. | Rôle Triage ou plus sur le dépôt, vérifié à chaque fois. Sinon le label est retiré, avec un commentaire. | MVP | ♻️ AR-05 |
| SE-10 | En tant que formateur, je traite **ma file d'attente en lot**. | Lien vers les issues ⏳ regroupées par séance, les plus anciennes d'abord. Validation de plusieurs demandes à la fois depuis la liste des issues GitHub ou en ligne de commande. | MVP | ♻️ AR-06 |
| SE-11 | En tant que participant·e, je vois l'état de **mes demandes**. | Encart sur ma page : « à revoir », avec un lien vers le retour, puis « en attente ». Le kata reste en bourgeon tant qu'il n'est pas validé. | MVP | ♻️ CD-02 |
| SE-06 | En tant que formateur, j'**annule** une validation. | Retirer ✅ suffit. L'arbre est recalculé au build suivant. | MVP | ♻️ AR-04 |
| SE-07 | En tant que participant·e, je déclare un kata ou demande un badge **en dehors du midi**. | Même formulaire, accessible à tout moment depuis ma page, sans séance à choisir. Donne une feuille ou une fleur et compte pour les badges. Un fruit demande d'avoir animé une séance. | MVP | 🔧 DV-01 |

**Déroulé type d'une séance (environ 1 h)**

| Temps | Contenu |
|---|---|
| 5 min | Accueil, formation des binômes |
| 5 min | Présentation du kata et de la contrainte du jour |
| 40 min | Pratique |
| 10 min | Tour de « ce que j'ai appris », puis QR code |

### E3 · Progression

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| PR-01 | En tant que participant·e, je vois **mon arbre en détail**. | URL stable par login. Les 8 branches sont toujours visibles. Un rameau nommé par kata pratiqué, avec ses fleurs et ses fruits ; un bourgeon par kata à explorer ; une plaque de bois, rouge ou or selon le degré. Le nom, le degré et le compte « 3 sur 6 » sont écrits. | MVP | 🔧 CD-01, CD-04 |
| PR-02 | En tant que participant·e, je **remonte le temps**. | Un curseur rejoue la pousse de l'arbre, séance par séance. | V2 | 🌱 |
| PR-03 | En tant que participant·e, je relis mon **carnet**. | Historique complet depuis la première séance, années précédentes comprises : date, kata, langage, binôme, phrase, lien vers le code. | MVP | 🔧 CD-05 |
| PR-04 | En tant que participant·e, je compare mes **katas miroirs**. | Les versions côte à côte, avec règles atteintes, tests et commits. Visible dès la deuxième édition. | V2 | 🌱 |
| PR-05 | En tant que participant·e, je vois mon **avant / après** sur un kata refait. | Quand une fleur apparaît, le carnet relie les deux versions du code et les deux phrases. | V2 | 🌱 |
| PR-06 | En tant que participant·e, on me suggère une **prochaine pousse**. | Une phrase et un lien : la branche la plus proche du degré suivant, ou une branche jamais ouverte. Jamais formulé comme un retard. | V2 | 🔧 CD-03 |
| PR-07 | En tant que participant·e, je reçois mon **semestre en katas**. | Une page à partager : nombre de séances, branches ouvertes, langages, binômes différents, première et dernière phrase du carnet. | V2 | 🌱 |
| PR-08 | En tant que participant·e, je retrouve **mon** arbre depuis n'importe quelle page. | Login mémorisé dans le navigateur. | Bonus | ♻️ CD-06 |
| PR-09 | En tant que participant·e, je garde mon arbre **d'une année sur l'autre**. | Les données ne sont jamais remises à zéro. Chaque année ajoute un cerne au tronc. | V2 | 🌱 |
| PR-10 | En tant que participant·e, j'ouvre **le détail d'une branche**. | Au clic sur une branche : ses katas, chaque séance (langage, binôme, phrase), ce qui manque pour le degré suivant et les katas encore en bourgeon. Objectifs pédagogiques lus dans le `README` quand ils existent. | V2 | 🌱 |

### E4 · Badges

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| BA-01 | En tant que participant·e, je gagne un **badge de branche** à chaque degré. | 8 branches × 3 degrés = 24 badges, calculés automatiquement. | MVP | 🔧 GA-03 |
| BA-02 | En tant que participant·e, je gagne des **badges de geste**. | Ils récompensent une manière de travailler. Cochés dans le formulaire, accordés avec la validation de la demande. Le formateur peut en retirer un. | V2 | 🔧 AR-03 |
| BA-03 | En tant que participant·e, je découvre des **badges cachés**. | Liés à un kata précis. La page affiche « ??? » jusqu'à ce qu'une personne de la promo le trouve. | Bonus | 🌱 |
| BA-04 | En tant que participant·e, je sais **pourquoi** j'ai un badge. | Chaque badge affiche sa condition, la date et la séance qui l'a débloqué. | MVP | 🌱 |
| BA-05 | En tant que participant·e, je **partage** un badge. | Une page par badge obtenu, avec un aperçu pour les réseaux sociaux. | Bonus | 🔧 UI-06 |
| BA-06 | En tant que concepteur, je dispose de **deux familles de badges**. | *Ema* (plaques) pour les branches, en bois, laque rouge puis or selon le degré. *Omamori* (porte-bonheur) pour les gestes et les badges cachés. Nom et degré toujours écrits en toutes lettres. | V2 | 🔧 GA-06 |
| BA-07 | En tant que participant·e, je vois ma **collection de badges** à côté de mon arbre. | Sur la même page personnelle, dans une zone distincte : badges obtenus, puis badges à portée avec leur condition. | MVP | 🔧 CD-04 |

### E5 · Forêt de la promo

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| FO-01 | En tant que membre de l'école, je vois la **forêt**. | Une seule forêt pour toutes les promos, avec un filtre par promo. Ordre indépendant de la taille des arbres. | MVP | 🔧 LI-01 |
| FO-02 | En tant que promo, nous avançons vers un **objectif commun**. | Par exemple « les 32 katas du catalogue explorés au moins une fois ». Progression visible en page d'accueil. | V2 | 🔧 LI-04 |
| FO-03 | En tant que promo, nous menons une **expédition** sur plusieurs midis. | Un long kata découpé en étapes, repris là où le groupe précédent s'est arrêté : Bouchonnois ou Money Problem, 12 étapes chacun. | V2 | 🔧 AR-03 (boss) |
| FO-04 | En tant que membre de la promo, je lis les **dernières choses apprises**. | Les phrases récentes du carnet, sur la page d'accueil. | V2 | 🌱 |
| FO-05 | En tant que nouvel·le arrivant·e, je comprends **comment jouer**. | 3 étapes : venir, pratiquer, déclarer. | MVP | ♻️ LI-05 |
| FO-06 | En tant qu'outil externe, je récupère les **données brutes**. | `data.json` publié. | Bonus | ♻️ LI-06 |

### E6 · Animation et tirage au sort

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| AN-01 | En tant qu'étudiant·e, je **me propose** pour animer un kata. | Ouvert dès le degré Découvrir sur la branche. Le formateur l'inscrit à la séance. | MVP | 🔧 AC-01 |
| AN-02 | En tant qu'animateur·rice, je dispose d'une **fiche** d'une page. | Déroulé minuté, 3 questions à poser, erreurs fréquentes. | V2 | 🔧 AC-01 |
| AN-03 | En tant que formateur, je **forme les binômes** au tirage. | Parmi les présent·es, en évitant les paires déjà faites. | V2 | 🔧 AC-03 |
| AN-04 | En tant que groupe, nous **clôturons** en 10 minutes. | Un tour de « ce que j'ai appris », puis le QR code. | MVP | 🔧 AC-06 |

### E7 · Identité visuelle et accessibilité

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| UI-01 | En tant que visiteur, j'entre dans le **dojo des kodama**. | Arbres, kodama et badges en pixel art, générés en SVG. Un kodama passe de graine à arbre avec l'étudiant·e. | V2 | 🔧 UI-01, GA-06 |
| UI-02 | En tant que visiteur, je choisis mon **thème** : Sakura, Soleil couchant ou Nuit au dojo. | Sélecteur dans l'en-tête, choix mémorisé dans le navigateur et appliqué avant l'affichage, sans flash. Première visite : Nuit si l'appareil est en mode sombre, Soleil couchant sinon. | V2 | 🔧 UI-02 |
| UI-03 | En tant que visiteur au clavier ou avec un lecteur d'écran, j'utilise tout le site. | Focus visible, cibles de 44 px, et chaque arbre a son équivalent en texte. | MVP | ♻️ UI-04 |
| UI-04 | En tant que visiteur sensible aux animations, je ne les subis pas. | `prefers-reduced-motion` respecté. | MVP | ♻️ UI-05 |

### E8 · Build, déploiement et qualité

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| BD-01 | En tant que participant·e, je vois mon arbre **à jour en quelques minutes**. | Workflow déclenché par les issues, les push, chaque nuit et à la demande. | MVP | ♻️ BD-01 |
| BD-02 | En tant que formateur, je n'ai **rien à héberger**. | GitHub Pages, permissions minimales par job. | MVP | ♻️ BD-02 |
| BD-03 | En tant que développeur, je teste les règles **sans réseau**. | Une fonction pure transforme les déclarations en arbre et en badges. Données factices fournies. | MVP | ♻️ BD-04, BD-06 |
| BD-04 | En tant que développeur, je suis protégé des **régressions**. | CI : typage, tests, formulaire à jour, build hors ligne. | MVP | ♻️ BD-05 |
| BD-05 | En tant qu'étudiant·e, je **contribue** au moteur. | Tickets d'initiation et règles testées en premier : le système devient lui-même un terrain de pratique. | V2 | 🌱 |

### E9 · Inscription

Seul prérequis pour l'étudiant·e : un compte GitHub. Aucun mot de passe ni compte à créer sur la plateforme.

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| IN-01 | En tant que nouvel·le étudiant·e, je m'inscris **en déclarant ma première séance**. | Même QR code que les autres. Ma première demande validée vaut inscription. | MVP | 🔧 DV-05 |
| IN-02 | En tant que formateur, j'inscris une personne **en validant sa première demande**. | Le bot signale « première demande ». Au ✅, il ajoute le login à la liste des participant·es et plante la graine. | MVP | 🔧 AR-05, AR-08 |
| IN-03 | En tant que formateur, j'inscris **toute une promo** d'un coup. | Liste de logins GitHub collée dans `data/participants.json`, avec la promo. | MVP | 🔧 AR-08 |
| IN-04 | En tant que formateur, je **désactive** une personne qui quitte l'école. | Son arbre sort de la forêt, son historique est conservé. | V2 | ♻️ AR-08 |
| IN-06 | En tant que nouvel·le étudiant·e, je sais **ce qui sera public** avant de m'inscrire. | Mention en tête du formulaire : login, arbre, badges, binôme et phrase sont visibles de tous. Avec une inscription par promo, l'information est donnée avant l'ajout. | MVP | 🌱 |
| IN-05 | En tant que participant·e, je demande le **retrait** de mes données. | Procédure écrite : arbre, badges, carnet et issues supprimés. | MVP | 🌱 |

### E10 · Flashcards

Un paquet par kata, dans un fichier Markdown à son nom. Déposer le fichier suffit à le publier.

| ID | User story | Critères d'acceptation | Prio | Origine |
|---|---|---|---|---|
| FC-01 | En tant que formateur, je **génère** un paquet à partir d'un kata. | Une skill Claude lit le `README` du kata et rédige 8 à 12 cartes au bon format. Je relis avant de publier. | MVP | 🌱 |
| FC-02 | En tant que formateur, j'**injecte** un paquet en déposant un fichier. | `data/flashcards/<kata>.md`, par l'interface de GitHub ou par une pull request. Aucun code à toucher. Déposer un fichier du même nom remplace le paquet. | MVP | 🔧 FC-01 |
| FC-03 | En tant que système, je **refuse un paquet mal formé**. | Kata inconnu, carte sans réponse, section vide ou question en double : la CI échoue et indique le fichier et la ligne. | MVP | 🔧 FC-01 |
| FC-04 | En tant que participant·e, je révise **avant et après** le kata. | Deux sections : « Avant » prépare les notions sans dévoiler la solution, « Après » consolide. | MVP | 🌱 |
| FC-05 | En tant que participant·e, je retourne les cartes et je **m'auto-évalue**. | Clic, Espace ou Entrée. « Je savais » ou « À revoir », bilan, puis reprise des seules cartes à revoir. Données gardées dans le navigateur. | MVP | ♻️ FC-02, FC-03 |
| FC-06 | En tant que participant·e, j'accède aux cartes **depuis le kata**. | Lien « Réviser les N cartes » dans le catalogue, sur la prochaine séance et dans le détail de la branche. Absent si le kata n'a pas de paquet. | MVP | 🔧 FC-04 |
| FC-07 | En tant que formateur, je modifie un paquet **sans effacer les révisions**. | Une carte est identifiée par son kata et sa question, pas par sa position : l'ordre peut changer. | V2 | 🔧 |
| FC-08 | En tant que formateur, je vois les **katas sans paquet**. | Liste affichée à la fin du build. | Bonus | 🌱 |

Les flashcards ne font rien pousser sur l'arbre : seul un kata validé compte.

**Format d'un paquet**

```markdown
# Gilded Rose

## Avant

### Qu'est-ce qu'un test de caractérisation ?
Un test qui décrit ce que le code fait **aujourd'hui**.
> 💡 Une astuce facultative, en dernière ligne.

## Après

### Pourquoi isoler une règle par type d'article ?
Chaque règle se lit, se teste et se modifie **seule**.
```

---

## 5. Catalogue de badges

### Badges de branche

| Branche | Katas au catalogue | Découvrir | Pratiquer | Transmettre |
|---|---|---|---|---|
| Baby Steps | 3 | Premier pas | Pas assuré | Guide |
| Basics | 3 | Apprenti | Outillé | Maître d'atelier |
| SQL | 3 | Curieux | Enquêteur | Commissaire |
| T.D.D | 6 | Premier rouge | Toujours au vert | Métronome |
| Algorithmique | 7 | Explorateur | Navigateur | Cartographe |
| Refactoring | 3 | Coup de balai | Restaurateur | Architecte |
| HTTP | 3 | Premier ping | Aiguilleur | Chef de gare |
| Avancé | 4 | Téméraire | Alpiniste | Premier de cordée |

### Badges de geste

| Badge | Condition |
|---|---|
| **Petits pas** | Un commit à chaque test vert, pendant toute une séance |
| **Page blanche** | Supprimer son code et recommencer dans la même séance |
| **Polyglotte** | Le même kata dans 2 langages |
| **Mains libres** | Une séance entière sans souris |
| **Sans else** | Un kata complet sans aucun `else` |
| **Ping-pong** | Une séance en binôme où l'un écrit le test, l'autre le code |
| **Dix binômes** | Avoir travaillé avec 10 personnes différentes |
| **Passeur** | Avoir fait équipe avec quelqu'un dont c'était la première séance |
| **Miroir** | Avoir fait au moins 2 éditions du kata miroir |

### Badges cachés

| Badge | Kata | Condition |
|---|---|---|
| **Chèvre d'or** | Goat Numeral | Réussir les nombres au-delà de 1 000 |
| **418** | WTF Wars | Renvoyer le bon code pour une création |
| **Bon chasseur** | Refactoring du Bouchonnois | Participer à la dernière étape de l'expédition |
| **37 couleurs** | DOOM Fire | Voir le feu s'animer dans la page |
| **Affaire classée** | SQL Murder Mystery | Trouver le coupable |

**À éviter** : badge de présence consécutive, badge du plus grand nombre de katas, badge du plus rapide. Ils récompensent la disponibilité ou la vitesse, pas la progression.

---

## 6. Modèle de données

```
Participant   login, promo, active, since
Branch        id, title                                  (titre ## du README de coda-katas)
Kata          id, branchId, title, url, languages[]?, parts[]?
Session       date, kataId, constraint?, hostLogin?, mirror?
Card          kataId, section (avant|apres), question, answerMd, tip?
Request       login, date, kataId, sessionId?, part?, language, partner?, gestures[], learned?, codeUrl?, status (pending|to-review|validated), issueUrl
Growth        login, branchId, kind (leaf|flower|fruit), at      (calculé)
BranchDegree  login, branchId, degree (0..3), at                 (calculé)
Badge         login, badgeId, at, session                        (calculé)
MirrorRun     login, edition, language, rulesReached, tests, commits, codeUrl, wouldNotDoAgain?
```

Flux : **README de coda-katas + JSON + issues GitHub** → règles pures → **HTML statique + data.json**.

---

## 7. Mise en route par étapes

| Étape | Contenu | Ce qu'on apprend |
|---|---|---|
| **0 · Papier** (4 séances) | Un arbre imprimé par personne au mur de la salle, des gommettes feuille / fleur / fruit, et une phrase notée à la clôture. Première édition du kata miroir. | Est-ce que l'arbre donne envie de revenir ? Les règles sont-elles comprises sans explication ? |
| **1 · MVP** | Catalogue lu depuis le dépôt, déclaration par QR code, validation par issue, arbre, carnet, badges de branche, flashcards, forêt. | Les demandes sont-elles faites sans relance ? Combien de temps prend leur validation ? |
| **2 · Se voir grandir** | Kata miroir côte à côte, avant / après, retour dans le temps, semestre en katas. | Les étudiant·es parlent-ils de leur progression ? |
| **3 · Collectif** | Expéditions, objectif commun, badges de geste et cachés. | |

Garder le code de la première édition du kata miroir **dès l'étape 0** : c'est la seule donnée impossible à reconstituer plus tard.

---

## 8. Ce qui change par rapport à Codémon

| Codémon | Codama | Pourquoi |
|---|---|---|
| Évaluation finale et notes (E12) | **Supprimée** | Demandé : rien n'est noté. |
| Créature à capturer par journée | **Une branche par thématique** | Les katas sont rangés par thème, pas par jour. |
| XP, niveaux, classement, podium | **Supprimés**, remplacés par l'arbre et la forêt | Sur un rendez-vous volontaire, un classement mesure surtout qui est disponible le midi. |
| Un exercice compte une seule fois | **Refaire un kata est récompensé** | C'est le principe même d'un kata. |
| Le formateur valide chaque demande | **Conservé** : validation par label sur l'issue | Le formateur garde un regard sur le travail de chacun·e. |
| Flashcards, un paquet par journée | **Un paquet par kata**, avec un « Avant » et un « Après » | Générées depuis le `README` du kata, publiées en déposant un fichier. |
| Compte à rebours de Noël, mondes | **Trois thèmes au choix** | Le système vit toute l'année. |

---

## 9. Décisions prises

| Sujet | Décision |
|---|---|
| Visibilité | Dépôt et site publics, sans connexion. Annoncé avant l'inscription. |
| Comptes | Tous les participant·es ont un compte GitHub. |
| Forêt | Une seule pour toutes les promos, avec un filtre par promo, pour favoriser la transmission entre années. |
| Durée d'une séance | Environ 1 h, dont 40 minutes de pratique. |
| Hors séance | Katas et badges peuvent être demandés à tout moment, puis validés comme les autres. |
| Identité visuelle | Le dojo des kodama, avec trois thèmes au choix : Sakura, Soleil couchant, Nuit au dojo. |
| Validation | Manuelle, par le formateur, sur l'issue GitHub. |
| Flashcards | Un paquet par kata, généré avec Claude puis déposé dans `data/flashcards/`. |
