# Le Livre de Papy — direction artistique (à appliquer à chaque épisode, sans qu'on le redemande)

Style : sitcom de science-fiction animée (Sci-Fi Sitcom Toon), vertical 1080 × 1920. Référence : l'épisode « L'histoire de la brosse à dents » (`films/papy-brosse/`).

## Formules d'épisode (nouveau, 2 décembre 2026)
Accroche dès la seconde 0, un fil rouge, Malik qui agit dans chaque époque, action au premier plan, 5–6 époques, 2 min à 2 min 30. Alterner les cinq formules : course-poursuite, défi, panne, témoin, classement. Détail et exemple : `films/LIVRE-DE-PAPY-FORMULES.md` (référence : `films/papy-television/`).

## Personnages
- **Papy** : chauve, couronne de cheveux blancs derrière la tête, grosse moustache blanche, sourcils blancs arrondis, joues roses, air doux ; blouse blanche (ombres gris-bleu) avec poches pleines de crayons, pull col roulé moutarde, pantalon prune, bottines. Épaules au bord de la blouse, bras le long du corps. Pupilles toujours visibles quand il plisse les yeux.
- **Malik** : cheveux bouclés bruns, sweat bleu roi, jean, baskets blanches ; épaules au bord du sweat, bras le long du corps, mains symétriques (pouces vers le corps). **Pas de sac** sauf si l'épisode en parle.
- Voix : Malik = Éloïse (voix d'enfant vers 290 Hz ; depuis fin novembre 2026 le service la rend plus grave : `tools/voice.py` la corrige automatiquement, voir `LIVRE-DE-PAPY-POUR-CHATGPT.md`). Papy = Fabrice, `+6%`, avec un texte parlé naturel dans `say` (choix de l'auteur du 5 décembre 2026, voir `LIVRE-DE-PAPY-NOUVEL-EPISODE.md`). Livrer **une seule vidéo verticale 9:16 avec les deux voix**, plus le fichier `papy-texte-timeline.txt` (une réplique par ligne avec début → fin). **Pas de version sans Papy ni de vidéo 16:9** (dernière décision de l'auteur, 20 novembre 2026).

## Noms des fichiers livrés — règle de classement

À partir des prochains épisodes, les fichiers **visibles au téléchargement** doivent porter uniquement le titre court, sans nom de série, numéro de version, format, support ou mention de Story.

Exemples : `L'histoire de la brosse.mp4`, `L'histoire des lunettes.zip`, `L'histoire des ciseaux.mp4`, `L'histoire de la fourchette.zip`.

- **MP4** : `L'histoire de <objet>.mp4` (ou `du / de la / des`, selon le français).
- **ZIP** : même titre, extension `.zip`.
- **GitHub Actions — nom de l'artefact** : le même titre simple, pas de `v1`, `short-9x16`, `story-voix`, etc.
- Conserver à l'intérieur de l'archive les fichiers nécessaires à la publication ; leurs noms secondaires peuvent rester descriptifs.
- Les noms techniques internes nécessaires au moteur restent autorisés tant qu'ils **ne sont pas exposés à l'utilisateur**.
- Ne pas relancer une vidéo validée uniquement pour renommer son fichier. Les anciennes copies téléchargées sur le téléphone ne changent pas automatiquement de nom.

## Détails (toujours)
- **L'objet de l'épisode est partout et bien visible** : Malik le tient à la maison, Papy tient la version de chaque époque à côté de lui (pas devant son visage), gros plan agrandi dans chaque époque.
- **Objets très détaillés** : formes réelles, matières, reflets, ombres, petites pièces (vis, coutures, boutons, poils, textures).
- **Figurants** (`people.js`) : vrai corps (visage, cou, bras, mains, jambes, chaussures), **habillés selon l'époque** ; plusieurs par époque, certains qui marchent, certains qui font une action liée au thème.
- **Décors riches qui disent l'époque au premier coup d'œil** : architecture, objets, véhicules et animaux **cohérents avec le lieu** (rien d'anachronique ni de hors-sujet : pas de voiture dans une usine, etc.). Sol détaillé, ciel vivant.
- **Animaux** : bien dessinés, anatomie lisible, mignons et expressifs.
- **Pas de temps mort** : aucun plan sans réplique où un personnage regarde ailleurs (pas de « STARE ») ; les seuls silences sont l'ouverture du portail, les arrivées et le retour à la maison.
- Panoramique sur le décor au début de chaque plan large ; sous-titres remontés (y ≈ 1560).
- **Bande historique — nouvelle référence pour les futurs épisodes** : ruban de **128 px** (plage 120–135 px) sur 1080 × 1920, **collé au bord supérieur** sur toute la largeur, deux lignes (lieu + date en gras ; courte description) et contraste fort. Pas de plaque épaisse flottante. Les anciens épisodes restent inchangés sans demande. Référence détaillée : `films/LIVRE-DE-PAPY-CAHIER-VISUEL-V2.md`.

## Cahier de qualité visuelle V2 (à respecter)
Le document `films/LIVRE-DE-PAPY-CAHIER-VISUEL-V2.md` précise les proportions des bras et mains, la prise de l'objet par Malik, les gestes naturels, les interdictions et le contrôle qualité image par image. Une règle générale de cette direction artistique ne doit pas contredire les exigences plus récentes de ce cahier.

## Jeu et finitions (depuis les lunettes)
- **Gestes** : Papy explique avec sa main libre quand il parle ; Malik bouge les bras quand il parle.
- **Malik essaie l'objet de l'époque** sur ses répliques (lunettes sur le nez, etc.).
- **Accessoire d'époque pour Papy** (chapeau du lieu et du temps) quand ça a du sens.
- **Mains** à vrais doigts (pouce, ongles) ; **visages** détaillés (rides et oreilles de Papy, cils et joues de Malik, sourcils et oreilles des figurants) ; **moustache qui bouge** quand Papy parle.
- **Ombres** au sol sous tout le monde ; **lumière** propre à chaque époque, sol qui s'assombrit vers le bas, léger vignettage.
- Figurants jamais collés à Papy ni coupés au bord ; personne devant l'objet dans les gros plans.

## Faits
- Dates, noms et lieux vérifiés ; pas de logo de marque dessiné ; sources notées dans le dossier de l'épisode.
