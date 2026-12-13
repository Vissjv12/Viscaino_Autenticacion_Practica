require('dotenv').config();

const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { createRemoteJWKSet, jwtVerify } = require('jose');

const app = express();
const port = Number(process.env.PORT || 3000);
const issuer = process.env.KEYCLOAK_ISSUER;
const clientId = process.env.KEYCLOAK_CLIENT_ID;
const appPublicUrl = process.env.APP_PUBLIC_URL || `http://localhost:${port}`;
const keycloakPublicUrl = process.env.KEYCLOAK_PUBLIC_URL || 'http://localhost:8180';
const jwks = createRemoteJWKSet(new URL(process.env.KEYCLOAK_JWKS_URI));

const posts = [
  { id: 1, author: 'ESPE Community', content: 'Bienvenido a la comunidad.', createdAt: new Date().toISOString() }
];

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/vendor/keycloak', express.static(path.join(__dirname, '..', 'node_modules', 'keycloak-js', 'lib')));
app.get('/config.js', (_req, res) => {
  res.type('application/javascript').send(`window.APP_CONFIG = ${JSON.stringify({ keycloakUrl: keycloakPublicUrl })};`);
});

async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;

  if (!token) return res.status(401).json({ error: 'Autenticación requerida' });

  try {
    const { payload } = await jwtVerify(token, jwks, { issuer });
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (payload.azp !== clientId && !audiences.includes(clientId)) {
      throw new Error('Token emitido para otro cliente');
    }
    req.user = payload;
    next();
  } catch (_error) {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    const roles = req.user?.realm_access?.roles || [];
    if (!roles.includes(role)) return res.status(403).json({ error: 'Permisos insuficientes' });
    next();
  };
}

app.get('/api/me', requireAuth, (req, res) => {
  res.json({
    username: req.user.preferred_username,
    email: req.user.email,
    roles: req.user.realm_access?.roles || []
  });
});

app.get('/api/posts', requireAuth, (_req, res) => res.json(posts));

app.post('/api/posts', requireAuth, (req, res) => {
  const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
  if (!content || content.length > 280) {
    return res.status(400).json({ error: 'La publicación debe tener entre 1 y 280 caracteres' });
  }

  const post = {
    id: Date.now(),
    author: req.user.preferred_username,
    content,
    createdAt: new Date().toISOString()
  };
  posts.unshift(post);
  res.status(201).json(post);
});

app.delete('/api/posts/:id', requireAuth, requireRole('ADMIN'), (req, res) => {
  const index = posts.findIndex((post) => String(post.id) === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Publicación no encontrada' });
  posts.splice(index, 1);
  res.status(204).end();
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));

app.listen(port, () => console.log(`ESPE Community disponible en ${appPublicUrl} (puerto interno ${port})`));
