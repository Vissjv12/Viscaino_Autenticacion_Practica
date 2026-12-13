import Keycloak from '/vendor/keycloak/keycloak.js';

const keycloak = new Keycloak({ url: window.APP_CONFIG.keycloakUrl, realm: 'community', clientId: 'community-app' });
const actions = document.querySelector('#session-actions');
const privateView = document.querySelector('#private-view');
const adminView = document.querySelector('#admin-view');
const postsView = document.querySelector('#posts');

function button(text, handler, className = '') {
  const element = document.createElement('button');
  element.textContent = text;
  element.className = className;
  element.addEventListener('click', handler);
  return element;
}

async function api(url, options = {}) {
  await keycloak.updateToken(30);
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${keycloak.token}`, ...(options.headers || {}) }
  });
  if (!response.ok) throw new Error((await response.json()).error || 'Error en la solicitud');
  return response.status === 204 ? null : response.json();
}

function renderPosts(posts) {
  postsView.replaceChildren();
  posts.forEach((post) => {
    const article = document.createElement('article');
    article.className = 'post';
    const title = document.createElement('strong');
    title.textContent = post.author;
    const content = document.createElement('p');
    content.textContent = post.content;
    article.append(title, content);
    if ((keycloak.tokenParsed?.realm_access?.roles || []).includes('ADMIN')) {
      article.append(button('Eliminar', async () => { await api(`/api/posts/${post.id}`, { method: 'DELETE' }); loadPosts(); }, 'danger'));
    }
    postsView.append(article);
  });
}

async function loadPosts() { renderPosts(await api('/api/posts')); }

async function start() {
  const authenticated = await keycloak.init({ onLoad: 'check-sso', pkceMethod: 'S256', checkLoginIframe: false });
  if (!authenticated) {
    actions.append(button('Iniciar sesión', () => keycloak.login({ redirectUri: `${window.location.origin}/` })));
    return;
  }

  actions.append(document.createTextNode(`Sesión activa como ${keycloak.tokenParsed.preferred_username}`));
  privateView.classList.remove('hidden');
  const profile = await api('/api/me');
  document.querySelector('#profile').textContent = `${profile.email} · Roles: ${profile.roles.join(', ')}`;
  if (profile.roles.includes('ADMIN')) adminView.classList.remove('hidden');
  await loadPosts();
}

document.querySelector('#logout').addEventListener('click', () => keycloak.logout({ redirectUri: `${window.location.origin}/` }));
document.querySelector('#post-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const content = document.querySelector('#content');
  await api('/api/posts', { method: 'POST', body: JSON.stringify({ content: content.value }) });
  content.value = '';
  await loadPosts();
});

start().catch((error) => {
  actions.textContent = error?.message || error?.error_description || error?.error || 'Error al conectar con Keycloak';
  actions.className = 'error-message';
});
