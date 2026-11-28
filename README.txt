MON LIVING DEX — version Android (PWA)

Contenu : index.html, manifest.webmanifest, sw.js.

Installation sur Android :
1. Héberge le contenu du dossier sur un site HTTPS (par exemple GitHub Pages).
2. Ouvre l'adresse dans Chrome sur ton Android.
3. Menu ⋮ > « Installer l'application » ou « Ajouter à l'écran d'accueil ».
4. Lance « Mon Living Dex » depuis l'écran d'accueil.

Les fiches et les noms déjà chargés sont stockés localement dans le navigateur/appareil (localStorage). Utilise régulièrement « Exporter ma sauvegarde » pour conserver une copie JSON. Pour restaurer : « Importer une sauvegarde ».

Les noms français sont récupérés à la demande depuis PokéAPI lors de la première consultation. Après chargement, ils sont mis en cache localement. Une connexion est donc nécessaire au premier affichage d'un nom non encore consulté.

IMPORTANT : l'évaluation automatique est indicative et volontairement prudente. Elle vérifie des critères généraux (Ball, sexe, génération, forme, évolution), mais ne connaît pas encore toutes les exceptions espèce par espèce. « À vérifier » n'est pas un verdict d'impossibilité. Le statut final doit être validé avec le règlement détaillé du Living Dex.
