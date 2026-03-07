# Endpoints Backend Requis

Ce document liste tous les endpoints que le backend doit implémenter pour que toutes les fonctionnalités du frontend fonctionnent.

## ✅ Endpoints Déjà Implémentés (qui fonctionnent)

- `GET /api/clubs` - Liste des clubs
- `GET /api/clubs/{id}` - Détails d'un club
- `GET /api/events` - Liste des événements (avec pagination)
- `GET /api/events/{id}` - Détails d'un événement
- `GET /api/events/club/{clubId}` - Événements d'un club
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `GET /api/auth/me` - Utilisateur connecté
- `GET /api/memberships/my` - Mes adhésions
- `POST /api/memberships/request` - Demander à rejoindre un club

## ❌ Endpoints À Implémenter

### 1. Propositions de Clubs
- `POST /api/club-proposals` - Proposer un nouveau club
- `GET /api/club-proposals` - Liste toutes les propositions (admin)
- `GET /api/club-proposals/pending` - Propositions en attente (admin)
- `GET /api/club-proposals/my` - Mes propositions (étudiant)
- `POST /api/club-proposals/{id}/approve` - Approuver une proposition (admin)
- `POST /api/club-proposals/{id}/reject` - Rejeter une proposition (admin)

### 2. Événements
- `POST /api/events` - Créer un événement (président)
- `PUT /api/events/{id}` - Modifier un événement (président)
- `POST /api/events/{id}/register` - S'inscrire à un événement
- `GET /api/events/{id}/capacity` - Vérifier la capacité disponible

### 3. Paiements
- `POST /api/payments` - Effectuer un paiement
- `POST /api/payments/simulate` - Simuler un paiement (dev)
- `GET /api/payments/my` - Mes paiements
- `GET /api/payments` - Tous les paiements (admin/trésorier)
- `GET /api/payments/pending` - Paiements en attente (trésorier)
- `POST /api/payments/{id}/validate` - Valider un paiement espèces (trésorier)

### 4. Tickets
- `GET /api/tickets/my` - Mes tickets
- `GET /api/tickets/{id}` - Détails d'un ticket
- `GET /api/tickets/{id}/pdf` - Télécharger PDF du ticket
- `POST /api/tickets/validate` - Valider un ticket (scan QR)
- `GET /api/tickets/event/{eventId}` - Tickets d'un événement (organisateur)

### 5. Certificats
- `GET /api/certificates/my` - Mes certificats
- `GET /api/certificates/{id}` - Détails d'un certificat
- `GET /api/certificates/{id}/pdf` - Télécharger PDF du certificat
- `GET /api/certificates/verify/{code}` - Vérifier un certificat par code

### 6. Bureau Exécutif
- `POST /api/executive-board/assign` - Attribuer un rôle
- `POST /api/executive-board/replace` - Remplacer un membre
- `GET /api/executive-board/club/{clubId}` - Membres du bureau d'un club
- `GET /api/executive-board/club/{clubId}/active` - Membres actifs du bureau
- `GET /api/executive-board/my` - Mes positions de bureau
- `POST /api/executive-board/{id}/revoke` - Révoquer un membre

### 7. Adhésions (compléments)
- `GET /api/memberships/club/{clubId}/pending` - Demandes en attente (président)
- `POST /api/memberships/{id}/validate` - Valider une adhésion (président)
- `POST /api/memberships/{id}/reject` - Rejeter une adhésion (président)

## Notes Importantes

1. **Tous les endpoints** (sauf `/auth/login` et `/auth/register`) nécessitent un token JWT dans le header `Authorization: Bearer {token}`

2. **Codes de statut HTTP attendus** :
   - `200` - Succès
   - `201` - Créé avec succès
   - `400` - Requête invalide
   - `401` - Non authentifié
   - `403` - Non autorisé
   - `404` - Non trouvé
   - `409` - Conflit (ex: déjà inscrit)
   - `500` - Erreur serveur

3. **Format des réponses** : JSON avec les champs définis dans les interfaces TypeScript des services frontend

4. **Gestion des erreurs** : Le frontend gère déjà les erreurs 500/404 avec des messages clairs indiquant que l'endpoint n'est pas encore implémenté.
