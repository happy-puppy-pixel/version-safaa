# Guide de Débogage - Erreurs 500

## Comment identifier les endpoints manquants

### 1. Ouvrir la Console du Navigateur (F12)
- Allez dans l'onglet **Console**
- Regardez les erreurs en rouge
- Les erreurs 500 indiquent qu'un endpoint est appelé mais n'existe pas ou rencontre une erreur

### 2. Vérifier l'Onglet Network (Réseau)
- Ouvrez l'onglet **Network** dans les DevTools
- Filtrez par **XHR** ou **Fetch**
- Cliquez sur une requête qui retourne **500**
- Regardez l'**URL** appelée (ex: `/api/events`)
- Regardez la **Response** pour voir le message d'erreur du backend

### 3. Vérifier les Logs du Backend
Dans le terminal où le backend tourne, vous verrez les erreurs détaillées :
```
org.springframework.web.servlet.mvc.method.annotation.ExceptionHandlerExceptionResolver : Resolved exception caused by...
```

## Endpoints qui doivent fonctionner MAINTENANT

### ✅ Fonctionnels (à vérifier)
- `GET /api/clubs` - Doit retourner une liste de clubs
- `GET /api/clubs/{id}` - Doit retourner les détails d'un club
- `GET /api/events?page=0&size=100` - Doit retourner une page d'événements
- `GET /api/events/{id}` - Doit retourner les détails d'un événement
- `GET /api/memberships/club/{id}` - Doit retourner les membres d'un club

### ❌ Probablement manquants (causent les erreurs 500)
- `GET /api/memberships/club/{id}` - Si erreur 500, l'endpoint n'existe pas ou a un bug
- `GET /api/events` - Si erreur 500, vérifier la pagination ou la structure de réponse

## Solutions Rapides

### Si `/api/events` retourne 500 :
Le backend doit retourner soit :
```json
{
  "content": [...],
  "totalElements": 10,
  "totalPages": 1,
  "size": 20,
  "number": 0
}
```

Ou simplement un tableau :
```json
[...]
```

### Si `/api/memberships/club/{id}` retourne 500 :
Vérifier que :
1. L'endpoint existe dans le backend
2. Il retourne un tableau de membres
3. Il gère correctement les erreurs si le club n'existe pas

## Test Rapide

Ouvrez dans votre navigateur (après connexion) :
- `http://localhost:8080/api/clubs` - Doit retourner JSON
- `http://localhost:8080/api/events?page=0&size=100` - Doit retourner JSON

Si ces URLs retournent 500, le problème est dans le backend, pas le frontend.
