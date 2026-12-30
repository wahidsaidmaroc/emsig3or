# Maison Café

Application React pour gérer les produits, les stocks et les commandes d'un coffee shop.

## Démarrage

Prérequis : Node.js compatible avec Vite (voir `package.json`).

```bash
npm install
npm run dev
```

Ouvrez l'adresse indiquée par Vite dans le navigateur.

## Fonctionnement

- Ajoutez ou modifiez les produits, leurs prix en dirhams (DH) et leurs stocks.
- Composez une commande avec un ou plusieurs produits. Sa validation enregistre la vente et décrémente les stocks.
- Consultez les ventes du jour, les stocks bas et l'historique des commandes.

Les produits initiaux sont des exemples. Les données sont enregistrées uniquement dans le stockage local du navigateur : elles ne sont ni synchronisées entre appareils ni sauvegardées sur un serveur. Effacer les données du navigateur les supprime. L'application ne gère pas les paiements.

Pour vérifier le projet : `npm run lint` et `npm run build`.
