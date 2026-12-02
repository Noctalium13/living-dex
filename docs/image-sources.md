# Inventaire des sources graphiques — 2026-12-01

Analyse statique de index.html sur explorateur-refonte-v2. Les URL dynamiques ne constituent pas une liste exhaustive des fichiers. Aucun téléchargement ni droit de redistribution confirmé par cet inventaire.

| Source | Ressources | Action |
|---|---|---|
| raw.githubusercontent.com/PokeAPI/sprites | Sprites Pokémon, illustrations officielles, objets | Inventorier les variantes et vérifier les droits des images, distincts de ceux du code |
| www.pokepedia.fr/api.php | Recherche et résolution dynamique des images | Identifier les fichiers exacts, leurs auteurs et licences |
| archives.bulbagarden.net/w/api.php | Cartes et autres images recherchées dynamiquement | Vérifier les droits par fichier; ne pas contourner les refus HTTP |
| raw.githubusercontent.com/libretro-thumbnails | Jaquettes | Vérifier la langue, la version et les droits |
| img.pokemondb.net/boxes/ | Jaquettes | Vérifier les droits et conserver les références par version |
| assets.tcgdex.net | Images TCG | Vérifier les conditions et les droits des illustrations |
| api.tcgdex.net/v2/ | Métadonnées TCG et références d'images | Inventorier les références par langue et extension |
| raw.githubusercontent.com/flibustier/pokemon-tcg-pocket-database/main/dist/ | Données TCG Pocket | Vérifier les références d'images indirectes et leurs droits |

## Conservation
Pour chaque fichier autorisé: original immuable, dérivé optimisé, SHA-256, URL exacte, date de récupération, licence ou autorisation, langue/version, statut de validation. Les fichiers non autorisés restent au stade de métadonnées. Préférer une copie locale autorisée et vérifiée; aucune suppression des références historiques avant test. Les maquettes et créations propres au projet doivent être conservées avec leur provenance.

Le rapport CI image-inventory.json recense les fichiers locaux, mais ne sauvegarde pas les images. Les sources dynamiques, les autres fichiers de données et les références indirectes restent à auditer.

## Registre de décision d'archivage — 2026-12-02

| Périmètre | État des droits | Action autorisée par le registre |
|---|---|---|
| 15 illustrations régionales (PS-023) | Autorisation utilisateur consignée dans AGENTS.md | Conserver les fichiers déjà autorisés, vérifier les originaux et la restauration |
| TCGdex : 103590 familles, 169 graphiques d'extensions | Non vérifié | Métadonnées uniquement |
| TCGdex : 4 préfixes | Non applicable au préfixe lui-même | Résoudre les références sans traiter le préfixe comme une image |
| PokeAPI, Poképédia, Bulbagarden, libretro, PokémonDB, Pokémon TCG, Scrydex, TCG Pocket | Non vérifié pour les illustrations | Métadonnées uniquement ; preuve par source et fichier avant archivage |

Une licence de code ou de métadonnées ne vaut pas autorisation de copier les illustrations. Pour chaque décision positive, conserver la preuve, son périmètre, la date et les restrictions (usage privé, redistribution, attribution). Aucun téléchargement massif par défaut. Les chiffres proviennent du run 46806621086 ; la classification statique ne prouve ni disponibilité ni exhaustivité des références dynamiques.
