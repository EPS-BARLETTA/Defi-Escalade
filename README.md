# Défi Escalade · Du Mont-Blanc à l’Everest

L’AS Escalade Vauban cumule les mètres gravis vers deux sommets. Le Mont-Blanc est atteint à 4 807 m cumulés. L’Everest se débloque à ce seuil et se termine à 13 656 m cumulés. Tout mètre supplémentaire franchissant le premier seuil compte pour la deuxième étape. La liste des sommets visibles se règle dans `public/peaks.js`. Les autres sommets gardent leurs visuels, leurs parcours et leurs bonus.

- `/` affiche la page de garde et `/expedition` le suivi global.
- `/suivi` et `/sommet/everest` donnent accès au détail des étapes.
- `/expedition?demo=1` simule le parcours, et `/demo` permet de tester les paliers du Mont-Blanc.
- `/compteur` permet d’ajouter une voie terminée avec un code de séance. `/prof` permet d’ouvrir et de fermer les séances et de corriger les saisies.

## Mise en ligne sur Cloudflare (une seule fois)

Aucun jeton ni secret n’est à copier dans GitHub : Cloudflare lit directement ce dépôt.

1. Créer un compte gratuit sur [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages → Create → Import a repository**, autoriser GitHub, choisir `Defi-Escalade`, branche `main`. Laisser la commande de déploiement `npx wrangler deploy`, puis **Deploy**. La base D1 `defi-escalade-db` est créée automatiquement et les tables au premier appel.
3. Dans le Worker `defi-escalade` : **Settings → Variables and Secrets → Add**, type **Secret**, nom `TEACHER_KEY`, valeur = le code professeur, **exactement 12 chiffres** (ex. `482915730264`, à inventer). Enregistrer.
4. L’adresse du site s’affiche en haut du Worker (`https://defi-escalade.<compte>.workers.dev`). Chaque modification poussée sur `main` est redéployée toute seule.

Pour changer le code prof : modifier le secret `TEACHER_KEY` dans Cloudflare. Il n’apparaît jamais dans le code ni dans GitHub.

## Exploitation

- Démarrer une séance sur l’iPad, avec 9 m par voie par défaut. L’iPad passe en mode saisie. Revenir à l’espace prof pour terminer ou corriger la séance.
- Aucun compte élève ni nom. Le public reçoit uniquement les agrégats. Le navigateur garde la saisie en cours dans l’onglet pour permettre une annulation.

`npm run build` produit le Worker. `npm test` vérifie les calculs et les accès avec SQLite local. `npm run dev` démarre une prévisualisation locale avec une base temporaire.

## Visuels

- Photo [Mont Blanc – Goûter route](https://commons.wikimedia.org/wiki/File:Mont_Blanc_-_Go%C3%BBter_route.jpg), Christian / Camptocamp, [CC BY-SA 2.0 France](https://creativecommons.org/licenses/by-sa/2.0/fr/). Redimensionnée et compressée, avec tracé de progression superposé. Le visuel adapté est sous la même licence.
- Logo AS Vauban fourni pour ce projet. Reproduit à l’identique. La licence de la photo ne s’applique pas à ce logo.
- Les capsules sont rédigées pour le défi, avec les liens vers leurs sources.
