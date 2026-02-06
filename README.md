# API Notes avec Authentification JWT

API Node.js pour gérer l'authentification et les notes avec JWT.

## Installation

```bash
npm install
```

## Démarrage

```bash
# Mode production
npm start

# Mode développement (avec nodemon)
npm run dev
```

Le serveur démarre sur `http://localhost:3001`

## Endpoints

### Authentification

#### Inscription
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "motdepasse",
  "name": "Nom Utilisateur" (optionnel)
}
```

#### Connexion
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "motdepasse"
}
```

### Notes (Routes protégées)

Toutes les routes nécessitent un header `Authorization: Bearer <token>`

#### Récupérer toutes les notes
```
GET /api/notes
Authorization: Bearer <token>
```

#### Récupérer une note
```
GET /api/notes/:id
Authorization: Bearer <token>
```

#### Créer une note
```
POST /api/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Ma note",
  "content": "Contenu de la note"
}
```

#### Modifier une note
```
PUT /api/notes/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Titre modifié",
  "content": "Nouveau contenu"
}
```

#### Supprimer une note
```
DELETE /api/notes/:id
Authorization: Bearer <token>
```

## Exemple d'utilisation avec fetch

```javascript
// Connexion
const response = await fetch('http://localhost:3001/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@test.com', password: '123456' })
});
const { token } = await response.json();

// Récupérer les notes
const notesResponse = await fetch('http://localhost:3001/api/notes', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const notes = await notesResponse.json();
```
