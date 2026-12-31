const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

function authEnvironment(handler, initial) {
  const sessionStorage = storage(initial);
  const localStorage = storage();
  const calls = [];
  const window = { PH_ANALYTICS_CONFIG: { supabaseUrl: 'https://example.test', supabasePublishableKey: 'public-key' } };
  const fetch = async (url, options) => {
    calls.push({ url, options });
    const [status, body] = await handler(url, options);
    return { ok: status >= 200 && status < 300, status, text: async () => body == null ? '' : JSON.stringify(body) };
  };
  vm.runInNewContext(read('dashboard/auth.js'), { window, sessionStorage, localStorage, fetch, Date, JSON, encodeURIComponent });
  return { auth: window.PH_DASH_AUTH, sessionStorage, localStorage, calls };
}

test('scripts locais têm sintaxe válida', () => {
  for (const file of ['script.js', 'portfolio-updates.js', 'analytics.js', 'analytics-config.js', 'dashboard/auth.js', 'dashboard/dashboard.js']) {
    assert.doesNotThrow(() => new vm.Script(read(file), { filename: file }));
  }
});

test('cartões apontam para páginas individuais incluídas no sitemap', () => {
  const html = read('index.html');
  const sitemap = read('sitemap.xml');
  for (const slug of ['bastidores', 'edu-grimaldi', 'clovis']) {
    const link = 'projetos/' + slug + '.html';
    assert.ok(html.includes('href="' + link + '"'));
    assert.ok(sitemap.includes('https://phmotions.com.br/' + link));
    const page = read(link);
    assert.match(page, /<video[^>]*controls/);
    assert.match(page, /rel="canonical"/);
    assert.match(page, /<h1>/);
  }
  assert.match(html, /data-ba-quick/);
  assert.match(html, /data-privacy-banner hidden/);
  assert.doesNotMatch(html, /src="analytics\.js/);
});

test('migração inclui campos, validação e função de ranking corrigida', () => {
  const schema = read('supabase/schema.sql');
  const migration = read('supabase/migrations/20261231_analytics_alignment.sql');
  assert.doesNotMatch(schema, /as \$\$;/);
  assert.match(migration, /add column if not exists engaged_seconds/);
  assert.match(migration, /add column if not exists watch_seconds/);
  assert.match(migration, /create policy "validated analytics inserts"/);
  assert.match(migration, /create or replace function public\.analytics_top_videos/);
  assert.match(migration, /is_analytics_admin\(\)/);
});

test('login autorizado guarda a sessão e usa JWT no RPC', async () => {
  const env = authEnvironment(url => {
    if (url.includes('grant_type=password')) return [200, { access_token: 'access', refresh_token: 'refresh', expires_in: 3600 }];
    if (url.endsWith('/rpc/is_analytics_admin')) return [200, true];
    if (url.includes('/logout')) return [204, null];
    return [500, null];
  });
  await env.auth.signIn('admin@example.test', 'password');
  assert.equal(env.auth.hasSession(), true);
  assert.equal(env.calls[1].options.headers.Authorization, 'Bearer access');
  assert.equal(env.calls[1].options.headers.apikey, 'public-key');
  await env.auth.signOut();
  assert.equal(env.auth.hasSession(), false);
});

test('login sem permissão encerra a sessão', async () => {
  const env = authEnvironment(url => {
    if (url.includes('grant_type=password')) return [200, { access_token: 'access', refresh_token: 'refresh', expires_in: 3600 }];
    if (url.endsWith('/rpc/is_analytics_admin')) return [200, false];
    return [204, null];
  });
  await assert.rejects(env.auth.signIn('visitor@example.test', 'password'), /não autorizado/);
  assert.equal(env.auth.hasSession(), false);
  assert.ok(env.calls.some(call => call.url.includes('/logout')));
});

test('sessão vencida compartilha uma única renovação', async () => {
  const env = authEnvironment(async url => {
    if (url.includes('grant_type=refresh_token')) {
      await Promise.resolve();
      return [200, { access_token: 'new', refresh_token: 'new-refresh', expires_in: 3600 }];
    }
    return [200, []];
  }, { ph_dashboard_session_v2: JSON.stringify({ access: 'old', refresh: 'old-refresh', expiresAt: 1 }) });
  const tokens = await Promise.all([env.auth.getAccessToken(), env.auth.getAccessToken()]);
  assert.deepEqual(tokens, ['new', 'new']);
  assert.equal(env.calls.length, 1);
});

test('falha na renovação limpa a sessão', async () => {
  const env = authEnvironment(() => [401, {}], {
    ph_dashboard_session_v2: JSON.stringify({ access: 'old', refresh: 'old-refresh', expiresAt: 1 })
  });
  await assert.rejects(env.auth.getAccessToken(), error => error.status === 401);
  assert.equal(env.auth.hasSession(), false);
});

test('métricas só carregam depois da escolha e podem ser desativadas', () => {
  class Element {
    constructor(dataset = {}) { this.dataset = dataset; this.listeners = {}; this.hidden = true; this.open = false; }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    click() { this.listeners.click?.(); }
    showModal() { this.open = true; }
    close() { this.open = false; this.listeners.close?.(); }
    focus() {}
  }
  const banner = new Element(), dialog = new Element(), close = new Element();
  const grant = new Element({ consent: 'granted' }), deny = new Element({ consent: 'denied' });
  const settings = new Element(), scripts = [];
  dialog.querySelector = () => close;
  const localStorage = storage(), sessionStorage = storage();
  let reloads = 0;
  const document = {
    activeElement: settings,
    head: { appendChild: script => scripts.push(script) },
    createElement: () => ({}),
    querySelector: selector => selector.includes('banner') ? banner : dialog,
    querySelectorAll: selector => selector.includes('consent') ? [grant, deny] : [settings]
  };
  vm.runInNewContext(read('portfolio-updates.js'), {
    document: {
      ...document,
      querySelector: selector => selector.includes('privacy-banner') ? banner : selector.includes('privacy-dialog') ? dialog : null
    },
    localStorage, sessionStorage, location: { reload: () => reloads++ }
  });
  assert.equal(banner.hidden, false);
  assert.equal(scripts.length, 0);
  deny.click();
  assert.equal(scripts.length, 0);
  settings.click();
  assert.equal(dialog.open, true);
  grant.click();
  assert.equal(scripts.length, 1);
  assert.equal(dialog.open, false);
  localStorage.setItem('ph_visitor_id', 'visitor');
  deny.click();
  assert.equal(localStorage.getItem('ph_visitor_id'), null);
  assert.equal(reloads, 1);
});
