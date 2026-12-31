(() => {
  'use strict';
  const cfg = window.PH_ANALYTICS_CONFIG || {};
  const base = String(cfg.supabaseUrl || '').replace(/\/$/, '');
  const key = String(cfg.supabasePublishableKey || '');
  const storageKey = 'ph_dashboard_session_v2';
  let memory = null;
  let refreshPromise = null;
  function read() {
    try { return JSON.parse(sessionStorage.getItem(storageKey) || 'null') || memory; }
    catch (_) { return memory; }
  }
  function save(session) {
    memory = session;
    try { sessionStorage.setItem(storageKey, JSON.stringify(session)); } catch (_) {}
  }
  function clear() {
    memory = null;
    try {
      sessionStorage.removeItem(storageKey);
      localStorage.removeItem('ph_dashboard_token');
      localStorage.removeItem('ph_dashboard_user');
    } catch (_) {}
  }
  function storeResponse(data) {
    if (!data?.access_token || !data?.refresh_token) throw new Error('Sessão inválida.');
    const expiresAt = Number(data.expires_at) || Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600);
    save({ access: data.access_token, refresh: data.refresh_token, expiresAt });
    return data.access_token;
  }
  async function request(path, body, token) {
    if (!base || !key) throw new Error('Conexão não configurada.');
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(base + path, {
      method: 'POST', headers, body: body == null ? undefined : JSON.stringify(body), cache: 'no-store'
    });
    const raw = await response.text();
    let data = null;
    try { data = raw ? JSON.parse(raw) : null; } catch (_) {}
    if (!response.ok) {
      const error = new Error(response.status === 401 || response.status === 403 ? 'Acesso não autorizado.' : 'Falha na conexão com o painel.');
      error.status = response.status;
      throw error;
    }
    return data;
  }
  async function getAccessToken() {
    const session = read();
    if (!session?.access || !session?.refresh) {
      const error = new Error('forbidden');
      error.status = 401;
      throw error;
    }
    if (session.expiresAt > Math.floor(Date.now() / 1000) + 60) return session.access;
    if (!refreshPromise) {
      refreshPromise = request('/auth/v1/token?grant_type=refresh_token', { refresh_token: session.refresh })
        .then(storeResponse)
        .catch(error => { clear(); error.status = 401; throw error; })
        .finally(() => { refreshPromise = null; });
    }
    return refreshPromise;
  }
  async function rpc(name, args = {}) {
    const token = await getAccessToken();
    return request('/rest/v1/rpc/' + encodeURIComponent(name), args, token);
  }
  async function signOut() {
    try {
      const session = read();
      if (session?.access) await request('/auth/v1/logout?scope=local', null, session.access);
    } finally { clear(); }
  }
  async function signIn(email, password) {
    const data = await request('/auth/v1/token?grant_type=password', { email, password });
    storeResponse(data);
    try {
      const allowed = await rpc('is_analytics_admin');
      if (allowed !== true) throw new Error('Acesso não autorizado.');
    } catch (error) {
      try { await signOut(); } catch (_) {}
      throw error;
    }
  }
  window.PH_DASH_AUTH = { signIn, signOut, getAccessToken, rpc, clear, hasSession: () => Boolean(read()?.refresh) };
})();

