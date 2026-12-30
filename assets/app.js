/* =========================================================
   Vintage Watch — الموقع العام
   ========================================================= */
(function () {
  'use strict';

  const CFG = window.VW_CONFIG || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const DEFAULT_SETTINGS = {
    store_name: 'Vintage Watch',
    store_name_ar: 'فينتج ووتش',
    tagline: 'ساعات فينتج وأنتيكة مختارة بعناية',
    about: 'متجر متخصص بالساعات الفينتج والأنتيكة وساعات البالة والكوبي ماستر. نختار كل قطعة بعناية ونعرض تفاصيلها بوضوح.',
    whatsapp: '',
    instagram: '',
    phone: '',
    location: ''
  };

  const CATEGORIES = CFG.categories || ['فينتج', 'أنتيكة', 'بالة', 'كوبي ماستر'];
  const STATUS = { available: 'متوفرة', reserved: 'محجوزة', sold: 'مباعة' };
  const GENDER_LABELS = { men: 'رجالي', women: 'نسائي' };

  const WA_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.1 15.09l-.34-.2-3 .87.88-2.93-.22-.35A8.1 8.1 0 0 1 12.04 3.8Zm-3.2 4.02c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.66 2.66 4.1 3.62 1.98.78 2.4.64 2.84.6.44-.04 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.42-1.34-1.66-.14-.24-.02-.38.1-.5.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.32-.76-1.8-.18-.42-.36-.42-.52-.42h-.46Z"/></svg>';
  const IG_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>';
  const PHONE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/></svg>';
  const LINK_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.5 1.5"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.5-1.5"/></svg>';

  const CAT_ICONS = {
    'فينتج': '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="21" r="11"/><path d="M16.5 10l1-4h5l1 4M16.5 32l1 4h5l1-4"/><path d="M20 15v6l4 2.5"/><circle cx="20" cy="21" r="1.4" fill="currentColor" stroke="none"/></svg>',
    'أنتيكة': '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="23" r="10"/><circle cx="20" cy="9" r="3"/><path d="M20 12v1M20 18.5V23l3.5 2M28 15.5l2-2M12 15.5l-2-2"/><circle cx="20" cy="23" r="1.3" fill="currentColor" stroke="none"/></svg>',
    'بالة': '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 8l13 6-13 6-13-6 13-6Z"/><path d="M7 20l13 6 13-6M7 26l13 6 13-6"/></svg>',
    'كوبي ماستر': '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9h16l6 8-14 15L6 17l6-8Z"/><path d="M6 17h28M15 9l-2 8 7 15 7-15-2-8"/></svg>'
  };
  const CAT_ICON_DEFAULT = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="12"/><path d="M20 13v7l5 3"/></svg>';
  const CAT_DESCS = {
    'فينتج': 'ساعات كلاسيكية من حقبات ماضية، بتصاميم خالدة.',
    'أنتيكة': 'قطع نادرة وعريقة تحمل بصمة الزمن.',
    'بالة': 'تشكيلة البالة المتجددة — قطع متنوعة تُضاف باستمرار.',
    'كوبي ماستر': 'نسخ بتشطيب عالٍ وتفاصيل قريبة من الأصل.'
  };

  const PLACEHOLDER = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">' +
    '<defs><radialGradient id="g" cx="50%" cy="42%" r="65%"><stop offset="0" stop-color="#2a2118"/><stop offset="1" stop-color="#0d0b09"/></radialGradient></defs>' +
    '<rect width="600" height="600" fill="url(#g)"/>' +
    '<g fill="none" stroke="#c8a45c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85">' +
    '<path d="M245 155l12-45h86l12 45M245 445l12 45h86l12-45"/>' +
    '<circle cx="300" cy="300" r="125"/><circle cx="300" cy="300" r="12" fill="#c8a45c" stroke="none"/>' +
    '<path d="M300 215v85l55 35"/></g>' +
    '<text x="300" y="535" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#c8a45c" opacity=".8" letter-spacing="6">VINTAGE WATCH</text>' +
    '</svg>'
  );

  /* ---------- Helpers ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmtPrice(p) {
    if (p === null || p === undefined || p === '') return 'السعر عند الطلب';
    const n = Number(p);
    if (!isFinite(n)) return 'السعر عند الطلب';
    return new Intl.NumberFormat('en-US').format(n) + ' د.ع';
  }
  function digitsWa(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0')) d = '964' + d.slice(1);
    return d;
  }
  function waLink(phone, text) {
    const d = digitsWa(phone);
    if (!d) return '';
    return 'https://wa.me/' + d + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function igLink(raw) {
    let h = String(raw || '').trim();
    if (!h) return '';
    if (/^https?:\/\//i.test(h)) return h;
    return 'https://instagram.com/' + h.replace(/^@/, '');
  }
  function igHandle(raw) {
    let h = String(raw || '').trim();
    if (!h) return '';
    if (/^https?:\/\//i.test(h)) h = h.replace(/\/+$/, '').split('/').pop() || h;
    return '@' + h.replace(/^@/, '');
  }

  /* ---------- Admin auth (Supabase Auth) ---------- */
  const AUTH_KEY = 'vw_admin_session';

  function readSession() {
    try {
      const raw = sessionStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function writeSession(session) {
    try {
      if (session) sessionStorage.setItem(AUTH_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(AUTH_KEY);
    } catch (e) {}
  }
  function toSession(data) {
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (Number(data.expires_in) || 3600)),
      email: (data.user && data.user.email) || ''
    };
  }

  async function authRequest(path, options = {}) {
    const headers = Object.assign({
      apikey: CFG.supabaseKey,
      'Content-Type': 'application/json'
    }, options.token ? { Authorization: 'Bearer ' + options.token } : {}, options.headers || {});
    const init = { method: options.method || 'GET', headers };
    if (options.json !== undefined) init.body = JSON.stringify(options.json);
    let res;
    try {
      res = await fetch(CFG.supabaseUrl + path, init);
    } catch (e) {
      throw new Error('تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.');
    }
    const text = await res.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch (e) { data = text; } }
    if (!res.ok) {
      const code = (data && (data.error_code || (typeof data.error === 'string' ? data.error : ''))) || '';
      const raw = (data && (data.msg || data.message || data.error_description)) || ('خطأ ' + res.status);
      let msg = raw;
      if (code === 'invalid_credentials' || /invalid login credentials/i.test(raw)) msg = 'البريد الإلكتروني أو كلمة السر غير صحيحة.';
      else if (code === 'email_not_confirmed') msg = 'هذا الحساب غير مفعّل.';
      else if (code === 'weak_password' || /password.*(characters|weak|length)/i.test(raw)) msg = 'كلمة السر ضعيفة. استخدم 8 أحرف على الأقل.';
      else if (code === 'same_password') msg = 'كلمة السر الجديدة مطابقة للقديمة. اختر كلمة أخرى.';
      const err = new Error(msg);
      err.status = res.status;
      err.code = code;
      throw err;
    }
    return data;
  }

  const auth = {
    async getSession() {
      const s = readSession();
      if (!s || !s.access_token) return null;
      const now = Math.floor(Date.now() / 1000);
      if (s.refresh_token && (!s.expires_at || s.expires_at - now < 60)) {
        try {
          const data = await authRequest('/auth/v1/token?grant_type=refresh_token', { method: 'POST', json: { refresh_token: s.refresh_token } });
          const next = toSession(data);
          if (!next.email) next.email = s.email || '';
          writeSession(next);
          return next;
        } catch (e) {
          writeSession(null);
          return null;
        }
      }
      return s;
    },
    async getToken() {
      const s = await auth.getSession();
      return s ? s.access_token : null;
    },
    async signIn(email, password) {
      const data = await authRequest('/auth/v1/token?grant_type=password', { method: 'POST', json: { email: email, password: password } });
      const session = toSession(data);
      writeSession(session);
      return session;
    },
    async signOut() {
      const s = readSession();
      writeSession(null);
      if (s && s.access_token) {
        try { await authRequest('/auth/v1/logout', { method: 'POST', token: s.access_token }); } catch (e) {}
      }
    },
    async changePassword(password) {
      const token = await auth.getToken();
      if (!token) { const e = new Error('انتهت الجلسة. سجّل الدخول من جديد.'); e.status = 401; throw e; }
      return authRequest('/auth/v1/user', { method: 'PUT', token: token, json: { password: password } });
    }
  };

  /* ---------- API ---------- */
  async function request(path, options = {}) {
    const headers = Object.assign({
      apikey: CFG.supabaseKey,
      Authorization: 'Bearer ' + (options.token || CFG.supabaseKey)
    }, options.headers || {});
    const init = { method: options.method || 'GET', headers, cache: 'no-store' };
    if (options.json !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.json);
    } else if (options.body !== undefined) {
      init.body = options.body;
    }
    let res;
    try {
      res = await fetch(CFG.supabaseUrl + path, init);
    } catch (e) {
      throw new Error('تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.');
    }
    const text = await res.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch (e) { data = text; } }
    if (!res.ok) {
      const msg = (data && data.message) || (data && data.error_description) || (data && data.msg) || ('خطأ ' + res.status);
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  const api = {
    async getWatches() {
      const rows = await request('/rest/v1/watches?select=*&order=created_at.desc');
      return Array.isArray(rows) ? rows : [];
    },
    async getSettings() {
      const rows = await request('/rest/v1/settings?select=data&id=eq.1');
      return (rows && rows[0] && rows[0].data) || {};
    },
    async rpc(fn, body, token) {
      return request('/rest/v1/rpc/' + encodeURIComponent(fn), { method: 'POST', json: body, token: token });
    },
    async uploadImage(blob, path, token) {
      const res = await fetch(CFG.supabaseUrl + '/storage/v1/object/' + CFG.bucket + '/' + path, {
        method: 'POST',
        headers: {
          apikey: CFG.supabaseKey,
          Authorization: 'Bearer ' + (token || CFG.supabaseKey),
          'Content-Type': blob.type || 'image/jpeg',
          'cache-control': 'max-age=31536000'
        },
        body: blob
      });
      const text = await res.text();
      if (!res.ok) {
        let msg = 'تعذّر رفع الصورة';
        try { const j = JSON.parse(text); if (j && (j.message || j.error)) msg = j.message || j.error; } catch (e) {}
        throw new Error(msg);
      }
      return { url: CFG.supabaseUrl + '/storage/v1/object/public/' + CFG.bucket + '/' + path, path };
    },
    async deleteImages(paths, token) {
      if (!paths || !paths.length) return;
      await request('/storage/v1/object/' + CFG.bucket, { method: 'DELETE', json: { prefixes: paths }, token: token });
    },
    auth: auth
  };

  /* ---------- State ---------- */
  const state = {
    watches: [],
    settings: Object.assign({}, DEFAULT_SETTINGS),
    filter: 'all',
    gender: 'all',
    search: '',
    sort: 'newest',
    loaded: false,
    modalWatch: null,
    gallery: 0
  };

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  /* ---------- Image fallback ---------- */
  function bindImageFallbacks(root) {
    $$('img[data-fallback]', root).forEach(img => {
      img.addEventListener('error', function handler() {
        img.removeEventListener('error', handler);
        img.src = PLACEHOLDER;
      }, { once: true });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  let revealObserver = null;
  function initReveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $$('.reveal').forEach(el => el.classList.add('in'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    observeReveals();
  }
  function observeReveals() {
    if (!revealObserver) { $$('.reveal').forEach(el => el.classList.add('in')); return; }
    $$('.reveal:not(.in)').forEach(el => revealObserver.observe(el));
  }

  /* ---------- Settings ---------- */
  function setLink(el, href, label) {
    if (!el) return;
    if (href) {
      el.hidden = false;
      el.setAttribute('href', href);
      if (label !== undefined) el.setAttribute('aria-label', label);
    } else {
      el.hidden = true;
      el.removeAttribute('href');
    }
  }

  function applySettings() {
    const s = state.settings;
    const name = (s.store_name || '').trim() || DEFAULT_SETTINGS.store_name;
    const nameAr = (s.store_name_ar || '').trim() || DEFAULT_SETTINGS.store_name_ar;
    const tagline = (s.tagline || '').trim() || DEFAULT_SETTINGS.tagline;
    const about = (s.about || '').trim() || DEFAULT_SETTINGS.about;

    document.title = nameAr + ' | ' + tagline;
    const bn = $('#brandName'); if (bn) bn.textContent = name;
    const bna = $('#brandNameAr'); if (bna) bna.textContent = nameAr;
    const heroTag = $('#heroTagline'); if (heroTag) heroTag.textContent = tagline;
    const aboutText = $('#aboutText'); if (aboutText) aboutText.textContent = about;

    const waHome = waLink(s.whatsapp, 'مرحباً، أرغب بالاستفسار عن ساعاتكم.');
    const ig = igLink(s.instagram);
    const phone = (s.phone || '').trim();
    const location = (s.location || '').trim();
    const waNumber = digitsWa(s.whatsapp);

    setLink($('#headerWhats'), waHome, 'تواصل عبر واتساب');
    setLink($('#floatWa'), waHome, 'تواصل عبر واتساب');
    setLink($('#floatIg'), ig, 'تواصل عبر إنستغرام');
    const heroWhats = $('#heroWhats');
    if (heroWhats) {
      if (waHome) { heroWhats.hidden = false; heroWhats.setAttribute('href', waHome); }
      else { heroWhats.hidden = true; heroWhats.removeAttribute('href'); }
    }

    // Contact panel
    const actions = $('#contactActions');
    const emptyNote = $('#contactEmpty');
    if (actions) {
      const parts = [];
      if (waHome) parts.push('<a class="btn btn-gold" href="' + esc(waHome) + '" target="_blank" rel="noopener">' + WA_SVG + ' واتساب</a>');
      if (ig) parts.push('<a class="btn btn-ghost" href="' + esc(ig) + '" target="_blank" rel="noopener">' + IG_SVG + ' إنستغرام</a>');
      if (phone) parts.push('<a class="btn btn-ghost" href="tel:' + esc(phone.replace(/\s+/g, '')) + '">' + PHONE_SVG + ' ' + esc(phone) + '</a>');
      actions.innerHTML = parts.join('');
      if (emptyNote) emptyNote.hidden = parts.length > 0;
    }

    // About info
    const info = $('#aboutInfo');
    if (info) {
      const rows = [];
      if (location) rows.push(['الموقع', esc(location), '']);
      if (phone) rows.push(['الهاتف', esc(phone), 'tel:' + esc(phone.replace(/\s+/g, ''))]);
      if (waHome) rows.push(['واتساب', esc(phone || ('+' + waNumber)), waHome]);
      if (ig) rows.push(['إنستغرام', esc(igHandle(s.instagram)), ig]);
      info.innerHTML = rows.map(r => {
        const label = '<span class="ai-label">' + r[0] + '</span>';
        const val = r[2]
          ? '<a class="ai-val" href="' + esc(r[2]) + '" target="_blank" rel="noopener">' + r[1] + '</a>'
          : '<span class="ai-val">' + r[1] + '</span>';
        return '<li>' + label + val + '</li>';
      }).join('');
      info.hidden = rows.length === 0;
    }

    // Footer contact
    const fc = $('#footerContact');
    if (fc) {
      const rows = [];
      if (waHome) rows.push('<a href="' + esc(waHome) + '" target="_blank" rel="noopener">واتساب</a>');
      if (ig) rows.push('<a href="' + esc(ig) + '" target="_blank" rel="noopener">' + esc(igHandle(s.instagram)) + '</a>');
      if (phone) rows.push('<a href="tel:' + esc(phone.replace(/\s+/g, '')) + '">' + esc(phone) + '</a>');
      if (location) rows.push('<span>' + esc(location) + '</span>');
      fc.innerHTML = rows.length ? rows.join('') : '<span class="muted">قنوات التواصل تُضاف قريباً.</span>';
    }
  }

  /* ---------- Categories ---------- */
  function catIcon(cat) { return CAT_ICONS[cat] || CAT_ICON_DEFAULT; }
  function catDesc(cat) { return CAT_DESCS[cat] || 'قسم إضافي من المجموعة.'; }

  function allCategories() {
    const cats = CATEGORIES.slice();
    state.watches.forEach(w => {
      const c = (w.category || '').trim();
      if (c && !cats.includes(c)) cats.push(c);
    });
    return cats;
  }

  function renderCategories() {
    const grid = $('#catGrid');
    if (!grid) return;
    const cats = allCategories();
    const counts = {};
    cats.forEach(c => counts[c] = 0);
    state.watches.forEach(w => {
      const c = (w.category || '').trim();
      if (c) counts[c] = (counts[c] || 0) + 1;
    });
    grid.innerHTML = cats.map((c, i) => (
      '<button class="cat-card reveal" type="button" data-cat="' + esc(c) + '" style="transition-delay:' + (i * 70) + 'ms">' +
        '<span class="cat-icon" aria-hidden="true">' + catIcon(c) + '</span>' +
        '<span class="cat-body">' +
          '<span class="cat-top"><strong>' + esc(c) + '</strong><span class="cat-count">' + (counts[c] || 0) + ' قطعة</span></span>' +
          '<span class="cat-desc">' + esc(catDesc(c)) + '</span>' +
        '</span>' +
        '<span class="cat-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg></span>' +
      '</button>'
    )).join('');
    observeReveals();

    // footer categories
    const fcats = $('#footerCats');
    if (fcats) {
      fcats.innerHTML = cats.map(c => '<button type="button" class="footer-cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('');
    }
  }

  /* ---------- Chips ---------- */
  function renderChips() {
    const box = $('#filterChips');
    if (!box) return;
    const cats = allCategories();
    if (state.filter !== 'all' && !cats.includes(state.filter)) state.filter = 'all';
    const items = [{ id: 'all', label: 'الكل' }].concat(cats.map(c => ({ id: c, label: c })));
    box.innerHTML = items.map(c => (
      '<button type="button" class="chip' + (state.filter === c.id ? ' active' : '') + '" data-filter="' + esc(c.id) + '" role="tab" aria-selected="' + (state.filter === c.id) + '">' + esc(c.label) + '</button>'
    )).join('');
  }

  function renderGenderChips() {
    const box = $('#genderChips');
    if (!box) return;
    const count = g => state.watches.filter(w => (w.gender || '') === g).length;
    const items = [
      { id: 'all', label: 'الكل' },
      { id: 'men', label: 'رجالي', count: count('men') },
      { id: 'women', label: 'نسائي', count: count('women') }
    ];
    box.innerHTML = items.map(g => (
      '<button type="button" class="chip gender-chip' + (state.gender === g.id ? ' active' : '') + '" data-gender="' + g.id + '" role="tab" aria-selected="' + (state.gender === g.id) + '">' + esc(g.label) +
        (g.count !== undefined ? ' <span class="chip-count">' + g.count + '</span>' : '') + '</button>'
    )).join('');
  }

  /* ---------- Watch cards ---------- */
  function firstImage(w) {
    if (Array.isArray(w.images)) {
      const found = w.images.find(i => i && i.url);
      if (found) return found.url;
    }
    return PLACEHOLDER;
  }

  function badgeHtml(w) {
    if (w.status === 'sold') return '<span class="badge badge-sold">مباعة</span>';
    if (w.status === 'reserved') return '<span class="badge badge-reserved">محجوزة</span>';
    return '';
  }

  function cardHtml(w) {
    const sold = w.status === 'sold';
    return (
      '<article class="watch-card' + (sold ? ' is-sold' : '') + '" data-id="' + esc(w.id) + '">' +
        '<button class="watch-media" type="button" data-open="' + esc(w.id) + '" aria-label="عرض تفاصيل ' + esc(w.title) + '">' +
          '<img class="watch-img" src="' + esc(firstImage(w)) + '" alt="' + esc(w.title) + '" loading="lazy" data-fallback>' +
          badgeHtml(w) +
          (w.featured ? '<span class="badge-featured">مميزة</span>' : '') +
        '</button>' +
        '<div class="watch-body">' +
          '<div class="watch-meta">' +
            '<span class="watch-tags">' +
              (w.category ? '<span class="watch-cat">' + esc(w.category) + '</span>' : '') +
              (GENDER_LABELS[w.gender] ? '<span class="gender-tag gender-' + esc(w.gender) + '">' + esc(GENDER_LABELS[w.gender]) + '</span>' : '') +
            '</span>' +
            (w.year ? '<span class="watch-year">' + esc(w.year) + '</span>' : '') +
          '</div>' +
          '<h3 class="watch-title">' + esc(w.title || '') + '</h3>' +
          (w.brand ? '<p class="watch-brand">' + esc(w.brand) + '</p>' : '') +
          '<div class="watch-foot">' +
            '<span class="watch-price' + ((w.price === null || w.price === undefined || w.price === '') ? ' is-ask' : '') + '">' + esc(fmtPrice(w.price)) + '</span>' +
            '<button class="watch-details" type="button" data-open="' + esc(w.id) + '">التفاصيل <span aria-hidden="true">←</span></button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function visibleWatches() {
    const q = state.search.trim().toLowerCase();
    let list = state.watches.filter(w => {
      if (state.filter !== 'all' && (w.category || '') !== state.filter) return false;
      if (state.gender !== 'all' && (w.gender || '') !== state.gender) return false;
      if (!q) return true;
      const hay = [w.title, w.brand, w.year, w.category, GENDER_LABELS[w.gender], w.description, w.condition, w.movement].join(' ').toLowerCase();
      return hay.includes(q);
    });
    const priceOf = w => (w.price === null || w.price === undefined || w.price === '' || !isFinite(Number(w.price))) ? null : Number(w.price);
    list.sort((a, b) => {
      if (state.sort === 'price-asc' || state.sort === 'price-desc') {
        const pa = priceOf(a), pb = priceOf(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return state.sort === 'price-asc' ? pa - pb : pb - pa;
      }
      const ta = new Date(a.created_at || 0).getTime() || 0;
      const tb = new Date(b.created_at || 0).getTime() || 0;
      return state.sort === 'oldest' ? ta - tb : tb - ta;
    });
    return list;
  }

  function renderFeatured() {
    const section = $('#featured');
    const grid = $('#featuredGrid');
    if (!section || !grid) return;
    const list = state.watches
      .filter(w => w.featured)
      .sort((a, b) => {
        const so = (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0);
        if (so !== 0) return so;
        return (new Date(b.created_at || 0).getTime() || 0) - (new Date(a.created_at || 0).getTime() || 0);
      })
      .slice(0, 6);
    if (!list.length) { section.hidden = true; grid.innerHTML = ''; return; }
    section.hidden = false;
    grid.innerHTML = list.map(cardHtml).join('');
    bindImageFallbacks(grid);
  }

  function renderWatches() {
    const grid = $('#watchGrid');
    const empty = $('#emptyState');
    if (!grid || !empty) return;

    const all = state.watches;
    const list = visibleWatches();
    updateCatalogCount(list, all);
    grid.innerHTML = list.map(cardHtml).join('');
    bindImageFallbacks(grid);

    if (list.length === 0) {
      grid.hidden = true;
      empty.hidden = false;
      const title = $('#emptyTitle');
      const text = $('#emptyText');
      const reset = $('#emptyReset');
      if (all.length === 0) {
        title.textContent = 'المجموعة قيد التجهيز';
        text.textContent = 'نضيف قطعاً جديدة باستمرار. تابعنا قريباً لاكتشاف أحدث الساعات.';
        reset.hidden = true;
      } else {
        title.textContent = 'لا توجد نتائج مطابقة';
        text.textContent = 'جرّب كلمة بحث أخرى أو اختر قسماً مختلفاً.';
        reset.hidden = false;
      }
    } else {
      grid.hidden = false;
      empty.hidden = true;
    }
  }

  function renderSkeletons() {
    const grid = $('#watchGrid');
    const empty = $('#emptyState');
    if (empty) empty.hidden = true;
    if (!grid) return;
    grid.hidden = false;
    grid.innerHTML = Array.from({ length: 8 }).map(() => (
      '<div class="watch-card skeleton-card" aria-hidden="true">' +
        '<div class="skeleton sk-media"></div>' +
        '<div class="watch-body">' +
          '<div class="skeleton sk-line sk-sm"></div>' +
          '<div class="skeleton sk-line sk-lg"></div>' +
          '<div class="skeleton sk-line sk-md"></div>' +
          '<div class="skeleton sk-line sk-sm"></div>' +
        '</div>' +
      '</div>'
    )).join('');
  }

  function renderAll() {
    applySettings();
    renderCategories();
    renderGenderChips();
    renderChips();
    renderFeatured();
    renderWatches();
    const stat = $('#statCount');
    if (stat) stat.textContent = String(state.watches.filter(w => w.status !== 'sold').length);
    const statCats = $('#statCats');
    if (statCats) statCats.textContent = String(allCategories().length);
  }

  function updateCatalogCount(list, all) {
    const cnt = $('#catalogCount');
    if (!cnt) return;
    if (!all.length) { cnt.hidden = true; cnt.textContent = ''; return; }
    cnt.hidden = false;
    cnt.textContent = list.length === all.length
      ? 'عدد الساعات: ' + all.length
      : 'عرض ' + list.length + ' من ' + all.length + ' ساعة';
  }

  /* ---------- Modal ---------- */
  let lastFocused = null;

  function watchIdFromHash() {
    const m = /^#watch=(.+)$/.exec(window.location.hash || '');
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }

  function watchUrl(id) {
    return window.location.origin + window.location.pathname + '#watch=' + encodeURIComponent(String(id));
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function openWatch(id, fromHash) {
    const modal = $('#watchModal');
    if (!modal) return;
    const raw = String(id);
    const w = state.watches.find(x => String(x.id) === raw);
    if (!w) return;
    const wasHidden = modal.hidden;
    if (wasHidden) lastFocused = document.activeElement;
    state.modalWatch = w;
    state.gallery = 0;
    renderModal();
    modal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => modal.classList.add('show'));
    if (wasHidden) {
      const closeBtn = $('.modal-close', modal);
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }
    if (fromHash !== true) {
      const target = '#watch=' + encodeURIComponent(raw);
      if (window.location.hash !== target) {
        try { history.pushState({ watch: raw }, '', target); } catch (e) {}
      }
    }
  }

  function closeModal(fromHash) {
    const modal = $('#watchModal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('show');
    document.body.classList.remove('modal-open');
    if (fromHash !== true && /^#watch=/.test(window.location.hash || '')) {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    }
    const finish = () => {
      modal.hidden = true;
      state.modalWatch = null;
      if (lastFocused && typeof lastFocused.focus === 'function') {
        try { lastFocused.focus({ preventScroll: true }); } catch (e) {}
      }
      lastFocused = null;
    };
    setTimeout(finish, 180);
  }

  function openFromHash() {
    const id = watchIdFromHash();
    if (!id) return;
    const modal = $('#watchModal');
    if (modal && modal.hidden) openWatch(id, true);
  }

  function trapFocus(e, root) {
    if (!root) return;
    const items = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter(el => el.getClientRects().length > 0);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !root.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }

  function renderModal() {
    const w = state.modalWatch;
    const content = $('#modalContent');
    if (!w || !content) return;

    const imgs = (Array.isArray(w.images) ? w.images : []).filter(i => i && i.url);
    const list = imgs.length ? imgs : [{ url: PLACEHOLDER }];
    const idx = Math.min(Math.max(state.gallery, 0), list.length - 1);
    state.gallery = idx;

    const stKey = STATUS[w.status] ? w.status : 'available';
    const stLabel = STATUS[stKey];
    const waMsg = 'مرحباً، أريد طلب هذه الساعة: ' + (w.title || '') + (w.brand ? ' (' + w.brand + ')' : '') + (w.year ? ' — ' + w.year : '') + '\n' + watchUrl(w.id);
    const wa = waLink(state.settings.whatsapp, waMsg);
    const ig = igLink(state.settings.instagram);

    const specs = [
      ['القسم', w.category],
      ['الفئة', GENDER_LABELS[w.gender] || ''],
      ['الماركة', w.brand],
      ['السنة / الحقبة', w.year],
      ['الحركة', w.movement],
      ['قياس العلبة', w.case_size],
      ['حالة القطعة', w.condition]
    ].filter(r => r[1]);

    const nav = list.length > 1
      ? '<button class="m-nav m-prev" type="button" data-gal="-1" aria-label="الصورة السابقة">›</button>' +
        '<button class="m-nav m-next" type="button" data-gal="1" aria-label="الصورة التالية">‹</button>' +
        '<span class="m-count">' + (idx + 1) + ' / ' + list.length + '</span>'
      : '';
    const thumbs = list.length > 1
      ? '<div class="m-thumbs">' + list.map((im, i) => (
          '<button type="button" class="m-thumb' + (i === idx ? ' active' : '') + '" data-thumb="' + i + '" aria-label="الصورة ' + (i + 1) + '">' +
            '<img src="' + esc(im.url) + '" alt="" data-fallback>' +
          '</button>'
        )).join('') + '</div>'
      : '';

    let cta = '';
    if (w.status === 'sold') {
      cta = '<div class="m-sold-note">هذه القطعة مُباعة. تصفّح المجموعة لمشاهدة القطع المتوفرة.</div>';
    } else {
      const btns = [];
      if (wa) btns.push('<a class="btn btn-gold" href="' + esc(wa) + '" target="_blank" rel="noopener">' + WA_SVG + ' اطلب عبر واتساب</a>');
      if (ig) btns.push('<a class="btn btn-ghost btn-ig" href="' + esc(ig) + '" target="_blank" rel="noopener">' + IG_SVG + ' اطلب عبر إنستغرام</a>');
      if (btns.length) cta += '<div class="m-cta-row">' + btns.join('') + '</div>';
      if (w.status === 'reserved') cta += '<p class="m-note">القطعة محجوزة حالياً. تواصل معنا للتأكد من توفرها.</p>';
      if (!btns.length) cta += '<p class="m-note">للاستفسار عن هذه الساعة تواصل معنا عبر قنوات التواصل في الأسفل.</p>';
    }

    content.innerHTML =
      '<div class="m-gallery">' +
        '<div class="m-main">' +
          '<img src="' + esc(list[idx].url) + '" alt="' + esc(w.title || '') + '" data-fallback>' +
          nav +
        '</div>' +
        thumbs +
      '</div>' +
      '<div class="m-info">' +
        '<div class="m-badges">' +
          '<span class="status-pill status-' + esc(stKey) + '">' + stLabel + '</span>' +
          (w.category ? '<span class="m-cat">' + esc(w.category) + '</span>' : '') +
          (GENDER_LABELS[w.gender] ? '<span class="gender-tag gender-' + esc(w.gender) + '">' + esc(GENDER_LABELS[w.gender]) + '</span>' : '') +
          (w.featured ? '<span class="m-cat m-cat-gold">مميزة</span>' : '') +
        '</div>' +
        '<h3 class="m-title" id="modalTitle">' + esc(w.title || '') + '</h3>' +
        ((w.brand || w.year) ? '<p class="m-sub">' + [w.brand, w.year].filter(Boolean).map(esc).join(' · ') + '</p>' : '') +
        '<p class="m-price' + ((w.price === null || w.price === undefined || w.price === '') ? ' is-ask' : '') + '">' + esc(fmtPrice(w.price)) + '</p>' +
        (specs.length ? '<dl class="m-specs">' + specs.map(r => '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' : '') +
        (w.description ? '<p class="m-desc">' + esc(w.description) + '</p>' : '') +
        '<div class="m-cta">' +
          '<button class="m-share" type="button" data-share-watch="' + esc(w.id) + '">' + LINK_SVG + ' نسخ رابط الساعة</button>' +
          cta +
        '</div>' +
      '</div>';

    bindImageFallbacks(content);
  }

  function stepGallery(delta) {
    const w = state.modalWatch;
    if (!w) return;
    const count = Math.max(1, (Array.isArray(w.images) ? w.images.filter(i => i && i.url).length : 0));
    if (count < 2) return;
    state.gallery = (state.gallery + delta + count) % count;
    renderModal();
  }

  /* ---------- Load data ---------- */
  async function loadData() {
    if (!state.loaded) {
      renderSkeletons();
      applySettings();
    }
    try {
      const [watches, settings] = await Promise.all([api.getWatches(), api.getSettings()]);
      state.watches = watches;
      state.settings = Object.assign({}, DEFAULT_SETTINGS, settings || {});
      state.loaded = true;
      renderAll();
      openFromHash();
    } catch (err) {
      console.error(err);
      state.loaded = true;
      if (!state.watches.length) {
        state.settings = Object.assign({}, DEFAULT_SETTINGS);
        renderAll();
        const grid = $('#watchGrid');
        const empty = $('#emptyState');
        if (grid) { grid.hidden = true; grid.innerHTML = ''; }
        if (empty) {
          empty.hidden = false;
          $('#emptyTitle').textContent = 'تعذّر تحميل الساعات';
          $('#emptyText').textContent = 'حدث خطأ في الاتصال. حدّث الصفحة وحاول مرة أخرى.';
          $('#emptyReset').hidden = true;
        }
      }
      toast(err.message || 'تعذّر تحميل البيانات');
    }
  }

  /* ---------- Events ---------- */
  function scrollToCatalog() {
    const el = $('#catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setFilter(cat) {
    state.filter = cat || 'all';
    renderChips();
    renderWatches();
  }

  function setGender(gender) {
    state.gender = gender || 'all';
    renderGenderChips();
    renderWatches();
  }

  function bindEvents() {
    // Header scroll state
    const header = $('#siteHeader');
    const toTop = $('#toTopBtn');
    const onScroll = () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 24);
      if (toTop) toTop.hidden = window.scrollY < 500;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Deep link to a watch (#watch=ID) + browser back/forward
    window.addEventListener('hashchange', () => {
      const id = watchIdFromHash();
      const watchModal = $('#watchModal');
      if (id) {
        openWatch(id, true);
      } else if (watchModal && !watchModal.hidden) {
        closeModal(true);
      }
    });

    // Mobile menu
    const menuBtn = $('#menuBtn');
    if (menuBtn && header) {
      menuBtn.addEventListener('click', () => {
        const open = header.classList.toggle('nav-open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      $$('#mainNav a').forEach(a => a.addEventListener('click', () => {
        header.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }));
      document.addEventListener('click', (e) => {
        if (header.classList.contains('nav-open') && !e.target.closest('#siteHeader')) {
          header.classList.remove('nav-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && header.classList.contains('nav-open')) {
          header.classList.remove('nav-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Category cards
    document.addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        setFilter(catBtn.getAttribute('data-cat'));
        scrollToCatalog();
        return;
      }
    });

    // Chips
    const chips = $('#filterChips');
    if (chips) {
      chips.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        setFilter(btn.getAttribute('data-filter'));
      });
    }

    // Gender chips
    const genderChips = $('#genderChips');
    if (genderChips) {
      genderChips.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-gender]');
        if (!btn) return;
        setGender(btn.getAttribute('data-gender'));
      });
    }

    // Search
    const search = $('#searchInput');
    let searchTimer = null;
    if (search) {
      search.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          state.search = search.value || '';
          renderWatches();
        }, 140);
      });
    }

    // Sort
    const sort = $('#sortSelect');
    if (sort) {
      sort.addEventListener('change', () => {
        state.sort = sort.value;
        renderWatches();
      });
    }

    // Reset filters
    const reset = $('#emptyReset');
    if (reset) {
      reset.addEventListener('click', () => {
        state.filter = 'all';
        state.gender = 'all';
        state.search = '';
        if (search) search.value = '';
        renderGenderChips();
        renderChips();
        renderWatches();
      });
    }

    // Open watch (cards, featured)
    ['#watchGrid', '#featuredGrid'].forEach(sel => {
      const root = $(sel);
      if (!root) return;
      root.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open]');
        if (!btn) return;
        openWatch(btn.getAttribute('data-open'));
      });
    });

    // Modal events
    const modal = $('#watchModal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-modal]')) { closeModal(); return; }
        const share = e.target.closest('[data-share-watch]');
        if (share) {
          const id = share.getAttribute('data-share-watch');
          copyText(watchUrl(id)).then(() => toast('تم نسخ رابط الساعة'));
          return;
        }
        const nav = e.target.closest('[data-gal]');
        if (nav) { stepGallery(Number(nav.getAttribute('data-gal'))); return; }
        const thumb = e.target.closest('[data-thumb]');
        if (thumb) {
          state.gallery = Number(thumb.getAttribute('data-thumb')) || 0;
          renderModal();
        }
      });
      const panel = $('.modal-panel', modal);
      if (panel) {
        let sx = 0, sy = 0;
        panel.addEventListener('touchstart', (e) => {
          const t = e.changedTouches && e.changedTouches[0];
          if (t) { sx = t.clientX; sy = t.clientY; }
        }, { passive: true });
        panel.addEventListener('touchend', (e) => {
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          const dx = t.clientX - sx;
          const dy = t.clientY - sy;
          if (Math.abs(dx) > 45 && Math.abs(dy) < 70) stepGallery(dx < 0 ? 1 : -1);
        }, { passive: true });
      }
    }

    document.addEventListener('keydown', (e) => {
      if (modal && !modal.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
        else if (e.key === 'ArrowLeft') { stepGallery(1); }
        else if (e.key === 'ArrowRight') { stepGallery(-1); }
        else if (e.key === 'Tab') { trapFocus(e, $('.modal-panel', modal)); }
      }
    });

    // Admin entry
    ['#adminLink', '#adminTopBtn'].forEach(sel => {
      const link = $(sel);
      if (!link) return;
      link.addEventListener('click', () => {
        if (window.VWAdmin && typeof window.VWAdmin.open === 'function') window.VWAdmin.open();
        else window.location.hash = 'admin';
      });
    });
  }

  /* ---------- Init ---------- */
  function init() {
    const yearEl = $('#yearNow');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    bindEvents();
    initReveal();
    loadData();
    if (window.location.hash === '#admin' && window.VWAdmin) {
      setTimeout(() => window.VWAdmin.open(), 0);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* ---------- Public namespace ---------- */
  window.VW = {
    config: CFG,
    api: api,
    auth: auth,
    state: state,
    esc: esc,
    fmtPrice: fmtPrice,
    waLink: waLink,
    igLink: igLink,
    digitsWa: digitsWa,
    CATEGORIES: CATEGORIES,
    GENDER_LABELS: GENDER_LABELS,
    STATUS: STATUS,
    toast: toast,
    refresh: loadData
  };
})();
