const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3001;
const SECRET_KEY = 'votre_cle_secrete_jwt_super_securisee'; // À changer en production

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Base de données en mémoire
let users = [];
let notes = [];
let noteIdCounter = 1;

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// Routes d'authentification

// POST /api/auth/register - Inscription
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email et mot de passe requis' });
  }

  // Vérifier si l'utilisateur existe déjà
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(409).json({ message: 'Utilisateur déjà existant' });
  }

  // Hasher le mot de passe
  const hashedPassword = await bcrypt.hash(password, 10);

  // Créer l'utilisateur
  const newUser = {
    id: users.length + 1,
    email,
    password: hashedPassword,
    name: name || email.split('@')[0]
  };

  users.push(newUser);

  // Générer le token JWT
  const token = jwt.sign(
    { id: newUser.id, email: newUser.email },
    SECRET_KEY,
    { expiresIn: '24h' }
  );

  res.status(201).json({
    token,
    user: { id: newUser.id, email: newUser.email, name: newUser.name }
  });
});

// POST /api/auth/login - Connexion
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email et mot de passe requis' });
  }

  // Trouver l'utilisateur
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Identifiants invalides' });
  }

  // Vérifier le mot de passe
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Identifiants invalides' });
  }

  // Générer le token JWT
  const token = jwt.sign(
    { id: user.id, email: user.email },
    SECRET_KEY,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name }
  });
});

// Routes des notes (protégées)

// GET /api/notes - Récupérer toutes les notes de l'utilisateur
app.get('/api/notes', authenticateToken, (req, res) => {
  const userNotes = notes.filter(note => note.userId === req.user.id);
  res.json(userNotes);
});

// GET /api/notes/:id - Récupérer une note spécifique
app.get('/api/notes/:id', authenticateToken, (req, res) => {
  const noteId = parseInt(req.params.id);
  const note = notes.find(n => n.id === noteId && n.userId === req.user.id);

  if (!note) {
    return res.status(404).json({ message: 'Note non trouvée' });
  }

  res.json(note);
});

// POST /api/notes - Créer une nouvelle note
app.post('/api/notes', authenticateToken, (req, res) => {
  const { title, content } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Le titre est requis' });
  }

  const newNote = {
    id: noteIdCounter++,
    userId: req.user.id,
    title,
    content: content || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  notes.push(newNote);
  res.status(201).json(newNote);
});

// PUT /api/notes/:id - Modifier une note
app.put('/api/notes/:id', authenticateToken, (req, res) => {
  const noteId = parseInt(req.params.id);
  const { title, content } = req.body;

  const noteIndex = notes.findIndex(n => n.id === noteId && n.userId === req.user.id);

  if (noteIndex === -1) {
    return res.status(404).json({ message: 'Note non trouvée' });
  }

  notes[noteIndex] = {
    ...notes[noteIndex],
    title: title || notes[noteIndex].title,
    content: content !== undefined ? content : notes[noteIndex].content,
    updatedAt: new Date().toISOString()
  };

  res.json(notes[noteIndex]);
});

// DELETE /api/notes/:id - Supprimer une note
app.delete('/api/notes/:id', authenticateToken, (req, res) => {
  const noteId = parseInt(req.params.id);
  const noteIndex = notes.findIndex(n => n.id === noteId && n.userId === req.user.id);

  if (noteIndex === -1) {
    return res.status(404).json({ message: 'Note non trouvée' });
  }

  notes.splice(noteIndex, 1);
  res.status(204).send();
});

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Le serveur fonctionne correctement' });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📝 Routes disponibles :`);
  console.log(`   POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   GET  http://localhost:${PORT}/api/notes`);
  console.log(`   POST http://localhost:${PORT}/api/notes`);
  console.log(`   GET  http://localhost:${PORT}/api/notes/:id`);
  console.log(`   PUT  http://localhost:${PORT}/api/notes/:id`);
  console.log(`   DELETE http://localhost:${PORT}/api/notes/:id`);
});
