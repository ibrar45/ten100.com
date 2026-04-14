(function () {
  const STORAGE_KEY = 'ten100_token';

  const $ = (id) => document.getElementById(id);

  function apiBase() {
    const v = $('apiBase').value.trim();
    return v || '/api/v1';
  }

  function getToken() {
    return localStorage.getItem(STORAGE_KEY) || '';
  }

  function setTokenDisplay() {
    const t = getToken();
    $('tokenState').textContent = t ? `${t.slice(0, 18)}…` : 'none';
  }

  async function req(path, options = {}) {
    const url = `${apiBase()}${path}`;
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(url, { ...options, headers });
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return { status: res.status, ok: res.ok, data };
  }

  function show(obj) {
    $('out').textContent =
      typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
  }

  $('btnRegister').addEventListener('click', async () => {
    const body = {
      username: $('regUsername').value.trim(),
      email: $('regEmail').value.trim(),
      password: $('regPassword').value,
      role: $('regRole').value,
    };
    const r = await req('/auth/register', { method: 'POST', body });
    show({ status: r.status, body: r.data });
    if (r.data && r.data.token) {
      localStorage.setItem(STORAGE_KEY, r.data.token);
      setTokenDisplay();
    }
  });

  $('btnLogin').addEventListener('click', async () => {
    const body = {
      email: $('loginEmail').value.trim(),
      password: $('loginPassword').value,
    };
    const r = await req('/auth/login', { method: 'POST', body });
    show({ status: r.status, body: r.data });
    if (r.data && r.data.token) {
      localStorage.setItem(STORAGE_KEY, r.data.token);
      setTokenDisplay();
    }
  });

  $('btnLogout').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    setTokenDisplay();
    show({ cleared: true });
  });

  $('btnHealth').addEventListener('click', async () => {
    const r = await req('/health', { method: 'GET' });
    show({ status: r.status, body: r.data });
  });

  $('btnMe').addEventListener('click', async () => {
    const r = await req('/auth/me', { method: 'GET' });
    show({ status: r.status, body: r.data });
  });

  $('btnProperties').addEventListener('click', async () => {
    const r = await req('/properties', { method: 'GET' });
    show({ status: r.status, body: r.data });
  });

  $('btnHostels').addEventListener('click', async () => {
    const r = await req('/hostels', { method: 'GET' });
    show({ status: r.status, body: r.data });
  });

  $('btnStartChat').addEventListener('click', async () => {
    const body = {
      listingType: $('listingType').value,
      listingId: $('listingId').value.trim(),
    };
    const r = await req('/chats/start', { method: 'POST', body });
    show({ status: r.status, body: r.data });
    if (r.data && r.data._id) $('chatId').value = r.data._id;
  });

  $('btnSendMsg').addEventListener('click', async () => {
    const chatId = $('chatId').value.trim();
    const text = $('msgText').value;
    const r = await req(`/chats/${encodeURIComponent(chatId)}/messages`, {
      method: 'POST',
      body: { text },
    });
    show({ status: r.status, body: r.data });
  });

  $('btnListMsgs').addEventListener('click', async () => {
    const chatId = $('chatId').value.trim();
    const r = await req(`/chats/${encodeURIComponent(chatId)}/messages`, {
      method: 'GET',
    });
    show({ status: r.status, body: r.data });
  });

  $('btnListMine').addEventListener('click', async () => {
    const r = await req('/chats/mine', { method: 'GET' });
    show({ status: r.status, body: r.data });
  });

  setTokenDisplay();
})();
