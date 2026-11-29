# Living Dex — Passation Codex / phase 5

## Reprise
Dépôt Noctalium13/living-dex, application index.html, GitHub Pages. Lire le code et les workflows actuels avant toute modification. Phase 4 : progression par génération, formes obligatoires, assistant de complétion, objectifs par jeu, cache, évolutions, shiny et événements expirés. Le workflow 46266090256 a réussi (tests mobiles et persistance). Le commit 4693f883de2ca5ba184d300cf64ee450556fb422 ajoute le rendu progressif des objectifs ; vérifier sa validation et les commits ultérieurs. Ne pas considérer l'exhaustivité des données ni les performances réelles comme validées.

## Phase 5 — proposition de feuille de route
1. Finaliser les anomalies résiduelles phase 4, notamment données PokéAPI réelles, évolutions sans version_group, formes et cache. Ne pas supposer qu'une évolution générique est compatible avec toutes les versions.
2. Modéliser les transferts officiels entre jeux/générations, Banque Pokémon, Poké Transfert et HOME, sens des transferts, restrictions d'espèce/forme, disponibilité actuelle et prérequis. Distinguer jeu d'origine, jeu d'obtention et destination.
3. Vérifier les méthodes permanentes des fabuleux, bonus de sauvegarde, distributions expirées, récompenses HOME, provenance et restrictions shiny. Distinguer confirmé, conditionnel, historique et non vérifié. Citer sources officielles et références fiables, sans inventer.
4. Intégrer ces informations aux fiches et objectifs par jeu, avec interface mobile et tests de parcours. Préserver les données existantes et la synchronisation.
5. Tests unitaires, API simulée, navigateur mobile, persistance, compatibilité, cas négatifs, performance mesurée. Exécuter les workflows et documenter limites et résultats.

## Contraintes utilisateur
Versions françaises ; méthodes les plus légitimes actuellement accessibles, matériel externe uniquement officiel ; ne pas présenter une distribution expirée comme accessible aujourd'hui. Règle tous shiny disponible mais désactivée par défaut. Pas de combobox pour les sélections principales. Conserver jaquettes françaises, descriptions par version, lieux et plans, objets et techniques CT/CS. Ne pas modifier les données de collection ni casser les règles existantes.

## Méthode de travail
Avancer en lots conséquents, sans demander un lien de workflow ni une confirmation à chaque petite modification. Vérifier directement les résultats GitHub, corriger les échecs et continuer dans le périmètre convenu. Demander intervention seulement pour accès, décision fonctionnelle majeure ou validation visuelle indispensable. Éviter les écritures concurrentes avec l'automatisation horaire ChatGPT ; utiliser une branche de travail et une PR si approprié. Fournir bilan des commits, tests, limites et décisions. Ne pas déclarer un test réussi sans preuve.
