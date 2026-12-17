# Le Livre de Papy — les formules d'épisode (validées par l'auteur le 2 décembre 2026)

Référence : `films/papy-television/` (« L'histoire de la télévision », formule **course-poursuite**, 2 min 10 s).
Le pilote court (`films/papy-television-pilote/`, 70 s) a servi d'essai ; l'auteur l'a trouvé « très bien, plus mouvementé », mais **un peu trop rapide** : les épisodes gardent leur durée habituelle, **2 min à 2 min 30**.

## Règles communes à toutes les formules
1. **Accroche à la seconde 0** : une phrase surprenante de Papy, sur une image forte de l'époque la plus étonnante (pas de « Papy, c'est quoi ? » en ouverture). Exemple : « La première star de la télévision… était une marionnette. »
2. **Un fil rouge** qui traverse toutes les époques (on cherche, on gagne, on répare…) : il donne envie de voir la suite.
3. **Malik agit dans chaque époque** (plan `act`) : il tourne, tend la main, saute, court, désigne… L'action se passe **au premier plan**, jamais cachée derrière Papy et Malik. Vérifier sur la planche d'images que l'objet n'est pas masqué.
4. **3 à 5 époques** (jamais 7), 3 à 5 répliques chacune, plans variés : `wide` (panoramique), `ins` (gros plan objet, personne devant), `act`, `cuP`/`cuM`.
5. **Rythme** : voix Papy `+6%` avec un champ `say` à l'oral naturel (voir `LIVRE-DE-PAPY-NOUVEL-EPISODE.md`), Malik `+14%` ; pauses par défaut 0,15 s avant et 0,25 s après chaque réplique ; arrivée dans une époque 0,7 s. Pas de temps mort.
6. **Chute finale** au salon : un rappel d'une époque (ex. « celle de 1956 n'avait pas besoin de piles ») puis une blague de Papy, puis l'outro.
7. Tout le reste de la direction artistique s'applique (`LIVRE-DE-PAPY-DIRECTION-ARTISTIQUE.md`, `LIVRE-DE-PAPY-CAHIER-VISUEL-V2.md`) : bande des époques 128 px collée en haut, deux voix, sans grésillements, faits vérifiés dans `SOURCES.md`.

## Dans chaque épisode (demande de l'auteur, 3 décembre 2026)
- **Un événement par époque** : quelque chose casse, tombe, prend feu, s'envole ou surprend. Il se passe vraiment quelque chose.
- **Des plans différents selon l'époque**, pas le même enchaînement partout : marche dans une rue (travelling), intérieur sombre, vue du dessus, gros plan sur les mains, plan large en extérieur…
- **Un gag récurrent qui évolue** : par exemple Malik garde un souvenir de chaque époque dans sa poche, et ils ressortent tous à la fin ; ou un score qui monte ; ou Papy qui perd son chapeau à chaque époque.
- **Des transitions qui varient** : pas toujours le portail. Une page qui se tourne, une chute par le haut, une porte qui s'ouvre, un zoom dans l'objet.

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

## Formule choisie pour chaque épisode (calendrier à partir du 4 décembre 2026)
Choisie selon l'objet ; jamais deux fois la même d'affilée.
| Date | Objet | Formule | Idée |
|---|---|---|---|
| 4 déc. | appareil photo | Défi | une photo par époque, score qui monte, les photos dans la poche de Malik |
| 5 déc. | réfrigérateur | Panne | le frigo de Papy tombe en panne, la glace fond : comment on gardait le froid avant |
| 6 déc. | machine à laver | Classement | Malik note chaque façon de laver le linge, de la rivière à la machine |
| 7 déc. | aspirateur | Course-poursuite | l'aspirateur aspire la chaussette de Malik, qui file d'époque en époque |
| 8 déc. | fer à repasser | Défi | repasser la chemise de Papy sans la brûler |
| 9 déc. | télécommande | Classement | les télécommandes notées, du fil au téléphone |
| 10 déc. | micro-ondes | Témoin | Percy Spencer et sa barre chocolatée fondue |
| 11 déc. | sèche-cheveux | Panne | |
| 12 déc. | stylo | Course-poursuite | |
| 13 déc. | gomme | Défi | |
| 14 déc. | cahier | Témoin | |
| 15 déc. | règle | Classement | |
| 16 déc. | taille-crayon | Panne | |
| 17 déc. | agrafeuse | Défi | |
| 18 déc. | trombone | Course-poursuite | |
| 19 déc. | ruban adhésif | Témoin | |
| 20 déc. | colle | Classement | |
| 21 déc. | calculatrice | Défi | |
| 22 déc. | cuillère | Classement | |
| 23 déc. | papier | Témoin | |
| 24 déc. | montre | Panne | |
| 25 déc. | crayon | Défi | |
| 26 déc. | savon | Course-poursuite | |
| 27 déc. | lunettes | Classement | |
| 28 déc. | brosse à dents | Défi | |
| 29 déc. | ampoule | Panne | |
| 30 déc. | radio | Témoin | |
| 31 déc. | ordinateur | Course-poursuite | |
| 1er janv. | clavier | Défi | |
| 2 janv. | souris | Classement | |
| 3 janv. | microphone | Témoin | |
| 4 janv. | ventilateur | Panne | |
| 5 janv. | grille-pain | Défi | |
| 6 janv. | bouilloire | Classement | |
| 7 janv. | robinet | Panne | |
| 8 janv. | balai | Course-poursuite | |
| 9 janv. | téléphone | Défi | Papy parie que Malik rate les vieux téléphones ; Mamie appelle à chaque époque |
| 10 janv. | fenêtre | Témoin | un artisan par époque ; Papy se cogne dans la vitre à chaque époque |
| 11 janv. | porte | Course-poursuite | |
| 12 janv. | poignée de porte | Classement | |
| 13 janv. | serrure | Défi | |
| 14 janv. | escalier | Course-poursuite | |
| 15 janv. | ascenseur | Panne | |
| 16 janv. | interrupteur | Défi | |
| 17 janv. | prise électrique | Témoin | |
| 18 janv. | lampe de poche | Classement | |
| 19 janv. | sonnette | Panne | |
| 20 janv. | parapluie | Témoin | remake de l'ancienne version |
| 21 janv. | clé | Course-poursuite | remake |
| 22 janv. | fermeture éclair | Défi | remake |
| 23 janv. | ciseaux | Classement | remake |
| 24 janv. | fourchette | Panne | remake |
| 25 janv. | couteau | Témoin | remake |
| 26 janv. | assiette | Course-poursuite | remake |
| 27 janv. | sac à dos | Défi | remake |
