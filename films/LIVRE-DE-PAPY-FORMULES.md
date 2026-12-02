# Le Livre de Papy — les formules d'épisode (validées par l'auteur le 2 décembre 2026)

Référence : `films/papy-television/` (« L'histoire de la télévision », formule **course-poursuite**, 2 min 10 s).
Le pilote court (`films/papy-television-pilote/`, 70 s) a servi d'essai ; l'auteur l'a trouvé « très bien, plus mouvementé », mais **un peu trop rapide** : les épisodes gardent leur durée habituelle, **2 min à 2 min 30**.

## Règles communes à toutes les formules
1. **Accroche à la seconde 0** : une phrase surprenante de Papy, sur une image forte de l'époque la plus étonnante (pas de « Papy, c'est quoi ? » en ouverture). Exemple : « La première star de la télévision… était une marionnette. »
2. **Un fil rouge** qui traverse toutes les époques (on cherche, on gagne, on répare…) : il donne envie de voir la suite.
3. **Malik agit dans chaque époque** (plan `act`) : il tourne, tend la main, saute, court, désigne… L'action se passe **au premier plan**, jamais cachée derrière Papy et Malik. Vérifier sur la planche d'images que l'objet n'est pas masqué.
4. **5 à 6 époques** (pas 7), 3 à 5 répliques chacune, plans variés : `wide` (panoramique), `ins` (gros plan objet, personne devant), `act`, `cuP`/`cuM`.
5. **Rythme** : voix Papy `+0%`, Malik `+10%` ; pauses par défaut 0,15 s avant et 0,25 s après chaque réplique ; arrivée dans une époque 0,7 s. Pas de temps mort.
6. **Chute finale** au salon : un rappel d'une époque (ex. « celle de 1956 n'avait pas besoin de piles ») puis une blague de Papy, puis l'outro.
7. Tout le reste de la direction artistique s'applique (`LIVRE-DE-PAPY-DIRECTION-ARTISTIQUE.md`, `LIVRE-DE-PAPY-CAHIER-VISUEL-V2.md`) : bande des époques 128 px collée en haut, deux voix, sans grésillements, faits vérifiés dans `SOURCES.md`.

## Les cinq formules (alterner : jamais deux fois la même d'affilée)
| Formule | Fil rouge | Ce que fait Malik dans chaque époque | Exemple |
|---|---|---|---|
| **Course-poursuite** | un objet de Malik tombe dans le livre et file d'époque en époque | il le voit, le poursuit, le rate de peu, le rattrape à la fin | télévision : la télécommande, volée par la marionnette, accrochée à la tour Eiffel, emportée par un chien |
| **Défi** | Papy parie que Malik ne saura pas utiliser l'objet de chaque époque | il essaie, rate, réussit ; un score s'affiche (1/6… 6/6) | clé, crayon, téléphone |
| **Panne** | l'objet de la maison est cassé ; on cherche comment il marchait avant | il démonte, répare, compare avec la version de l'époque | grille-pain, ventilateur, robinet |
| **Témoin** | un personnage d'époque (inventeur, artisan) rejoint Malik et Papy pour une époque, puis passe le relais au suivant | il aide l'inventeur à son geste clé | microphone, radio |
| **Classement** | Malik note chaque version de l'objet (de « bof » à « génial ») | il teste et colle une étiquette ; la meilleure n'est pas celle qu'on croit | balai, bouilloire, souris |

## Construire un épisode « course-poursuite »
- Copier `films/papy-television/` ; garder `toon.js`, `chars.js`, `people.js`, `worlds.js`, les outils audio.
- Écrire `lines.json`, `SOURCES.md`, puis `story.js` (PLAN : `hook`, puis une époque par ligne avec `ARRIVE`, `wide`, `ins`, `act`, `RUSH`).
- Le fichier des décors (`tv.js` dans l'exemple) exporte `w1`…`w6` et `ACT = { id, u }` : les accessoires bougent avec la réplique en cours (le disque tourne quand Malik parle, la télécommande s'envole…).
- `main.js` : `ACTCAM` (cadre du plan d'action par époque) et `act()` (pose de Malik). `hasRemote()` dit quand Malik tient son objet.
- Contrôler une planche d'images par époque (début, action, fin) avant le rendu final.
