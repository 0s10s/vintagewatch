/* =========================================================
   Vintage Watch — لوحة التحكم
   ========================================================= */
(function () {
  'use strict';

  const VW = window.VW;
  if (!VW) return;
  const { api, esc, fmtPrice, CATEGORIES, GENDER_LABELS, STATUS, toast } = VW;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const MAX_IMAGES = 10;

  const A = {
    open: false,
    authed: false,
    email: '',
    tab: 'watches',
    view: 'list',
    watches: [],
    settings: {},
    editing: null,
    images: [],
    removedPaths: [],
    loading: false,
    saving: false,
    search: '',
    genderFilter: 'all'
  };

  const ICONS = {
    lock: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0 0-3L17 5a2.1 2.1 0 0 0-3 0L3.5 15.5V20Z"/><path d="M13.5 6.5L17 10"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    watch: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M25 11l2-7h10l2 7M25 53l2 7h10l2-7"/><circle cx="32" cy="32" r="21"/><path d="M32 19v13l8.5 5.5"/></svg>'
  };

  /* ---------- Overlay ---------- */
  function ensureOverlay() {
    if ($('#adminOverlay')) return;
    const root = $('#adminRoot');
    root.innerHTML =
      '<div class="admin-overlay" id="adminOverlay" hidden>' +
        '<div class="admin-shell">' +
          '<header class="admin-top">' +
            '<div class="admin-brand">' +
              '<span class="admin-logo" aria-hidden="true">VW</span>' +
              '<div><strong>لوحة التحكم</strong><small>Vintage Watch</small></div>' +
            '</div>' +
            '<div class="admin-top-actions">' +
              '<button class="admin-btn admin-btn-ghost" type="button" data-admin-action="view-site">عرض الموقع</button>' +
              '<button class="admin-btn admin-btn-ghost" type="button" data-admin-action="logout" id="adminLogout" hidden>تسجيل الخروج</button>' +
            '</div>' +
          '</header>' +
          '<div class="admin-body" id="adminBody"></div>' +
        '</div>' +
      '</div>';
  }

  function openAdmin() {
    ensureOverlay();
    const overlay = $('#adminOverlay');
    // close public modal if open
    const pubModal = $('#watchModal');
    if (pubModal && !pubModal.hidden) {
      const btn = $('[data-close-modal]', pubModal);
      if (btn) btn.click();
    }
    A.open = true;
    overlay.hidden = false;
    overlay.scrollTop = 0;
    document.body.classList.add('admin-open');
    const body = $('#adminBody');
    if (body && !A.authed) body.innerHTML = '<div class="admin-loading">جارٍ التحقق…</div>';
    VW.auth.getSession().then(session => {
      if (!A.open) return;
      if (session) {
        A.authed = true;
        A.email = session.email || '';
        renderDashboard();
        loadAdminData();
      } else {
        A.authed = false;
        renderLogin();
      }
    });
  }

  function closeAdmin() {
    const overlay = $('#adminOverlay');
    if (!overlay) return;
    cleanupDraftImages();
    overlay.hidden = true;
    A.open = false;
    A.view = 'list';
    A.editing = null;
    A.images = [];
    A.removedPaths = [];
    document.body.classList.remove('admin-open');
    if (window.location.hash === '#admin') {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}
    }
  }

  function cleanupDraftImages() {
    A.images.forEach(im => {
      if (im.preview && im.preview.startsWith('blob:')) {
        try { URL.revokeObjectURL(im.preview); } catch (e) {}
      }
    });
  }

  /* ---------- Login (Supabase Auth) ---------- */
  async function handleAuthError(err) {
    const msg = String((err && err.message) || '');
    const isAuth = (err && err.status === 401) || /غير مصرح|permission denied|JWT|انتهت الجلسة/i.test(msg);
    if (!isAuth) return false;
    try { await VW.auth.signOut(); } catch (e) {}
    A.authed = false;
    A.email = '';
    A.tab = 'watches';
    A.watches = [];
    A.settings = {};
    A.view = 'list';
    A.editing = null;
    A.images = [];
    A.removedPaths = [];
    renderLogin();
    toast('انتهت الجلسة. سجّل الدخول من جديد.');
    return true;
  }

  async function requireToken() {
    const token = await VW.auth.getToken();
    if (!token) {
      const err = new Error('انتهت الجلسة');
      err.status = 401;
      throw err;
    }
    return token;
  }

  function renderLogin() {
    const logoutBtn = $('#adminLogout');
    if (logoutBtn) logoutBtn.hidden = true;
    const body = $('#adminBody');
    body.innerHTML =
      '<div class="admin-login">' +
        '<div class="pin-card">' +
          '<span class="pin-lock" aria-hidden="true">' + ICONS.lock + '</span>' +
          '<h1>لوحة التحكم</h1>' +
          '<p>سجّل الدخول بحساب المدير فقط.</p>' +
          '<form id="loginForm" class="login-form" novalidate>' +
            '<div class="field">' +
              '<label for="loginEmail">البريد الإلكتروني</label>' +
              '<input id="loginEmail" type="email" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false" required>' +
            '</div>' +
            '<div class="field">' +
              '<label for="loginPass">كلمة السر</label>' +
              '<input id="loginPass" type="password" dir="ltr" autocomplete="current-password" required>' +
            '</div>' +
            '<p class="pin-error" id="loginError" role="alert"></p>' +
            '<button class="admin-btn admin-btn-gold admin-btn-block" type="submit" id="loginBtn">دخول</button>' +
          '</form>' +
          '<button class="admin-text-btn" type="button" data-admin-action="view-site">العودة إلى الموقع</button>' +
        '</div>' +
      '</div>';

    const form = $('#loginForm', body);
    const emailInput = $('#loginEmail', body);
    const passInput = $('#loginPass', body);
    const err = $('#loginError', body);
    const btn = $('#loginBtn', body);
    const card = $('.pin-card', body);
    emailInput.focus();

    [emailInput, passInput].forEach(inp => inp.addEventListener('input', () => { err.textContent = ''; }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      const email = emailInput.value.trim();
      const password = passInput.value;
      if (!email || !password) {
        err.textContent = 'أدخل البريد الإلكتروني وكلمة السر.';
        return;
      }
      btn.disabled = true;
      btn.textContent = 'جارٍ الدخول…';
      err.textContent = '';
      try {
        const session = await VW.auth.signIn(email, password);
        A.authed = true;
        A.email = session.email || email;
        toast('مرحباً بك في لوحة التحكم');
        renderDashboard();
        loadAdminData();
      } catch (e2) {
        err.textContent = e2.message || 'تعذّر تسجيل الدخول.';
        passInput.value = '';
        passInput.focus();
        if (card) {
          card.classList.remove('shake');
          void card.offsetWidth;
          card.classList.add('shake');
        }
        btn.disabled = false;
        btn.textContent = 'دخول';
      }
    });
  }

  async function logout() {
    A.authed = false;
    A.email = '';
    A.tab = 'watches';
    A.watches = [];
    A.settings = {};
    try { await VW.auth.signOut(); } catch (e) {}
    closeAdmin();
    toast('تم تسجيل الخروج');
  }

  /* ---------- Data ---------- */
  async function loadAdminData() {
    A.loading = true;
    if (A.tab === 'watches' && A.view === 'list') renderWatchesTab();
    try {
      const [watches, settings] = await Promise.all([api.getWatches(), api.getSettings()]);
      A.watches = watches;
      A.settings = settings || {};
    } catch (err) {
      toast(err.message || 'تعذّر تحميل البيانات');
    } finally {
      A.loading = false;
      renderCurrent();
    }
  }

  function renderDashboard() {
    const logoutBtn = $('#adminLogout');
    if (logoutBtn) logoutBtn.hidden = false;
    renderCurrent();
  }

  function renderCurrent() {
    if (!A.authed) { renderLogin(); return; }
    if (A.tab === 'settings') { renderSettingsTab(); return; }
    if (A.view === 'form') renderForm();
    else renderWatchesTab();
  }

  function tabsHtml(active) {
    return '<nav class="admin-tabs" role="tablist" aria-label="أقسام لوحة التحكم">' +
      '<button type="button" class="admin-tab' + (active === 'watches' ? ' active' : '') + '" data-tab="watches" role="tab" aria-selected="' + (active === 'watches') + '">الساعات</button>' +
      '<button type="button" class="admin-tab' + (active === 'settings' ? ' active' : '') + '" data-tab="settings" role="tab" aria-selected="' + (active === 'settings') + '">إعدادات الموقع</button>' +
    '</nav>';
  }

  /* ---------- Watches list ---------- */
  function adminWatchRow(w) {
    const img = (Array.isArray(w.images) && w.images.find(i => i && i.url)) || null;
    const st = STATUS[w.status] ? w.status : 'available';
    const count = Array.isArray(w.images) ? w.images.filter(i => i && i.url).length : 0;
    return '<article class="admin-watch" data-id="' + esc(w.id) + '">' +
      '<div class="admin-watch-thumb">' + (img ? '<img src="' + esc(img.url) + '" alt="" loading="lazy">' : '<span>لا صورة</span>') + '</div>' +
      '<div class="admin-watch-info">' +
        '<h3>' + esc(w.title || '') + '</h3>' +
        '<p>' + ([w.category, GENDER_LABELS[w.gender], w.brand, w.year].filter(Boolean).map(esc).join(' · ') || '—') + '</p>' +
        '<div class="admin-watch-tags">' +
          '<span class="status-pill status-' + esc(st) + '">' + STATUS[st] + '</span>' +
          (GENDER_LABELS[w.gender] ? '<span class="gender-tag gender-' + esc(w.gender) + '">' + esc(GENDER_LABELS[w.gender]) + '</span>' : '') +
          '<span class="admin-price">' + esc(fmtPrice(w.price)) + '</span>' +
          (w.featured ? '<span class="tag-gold">مميزة</span>' : '') +
          '<span class="admin-imgs">' + count + ' صورة</span>' +
        '</div>' +
      '</div>' +
      '<div class="admin-watch-actions">' +
        '<button type="button" class="admin-icon-btn" data-admin-action="edit" data-id="' + esc(w.id) + '" aria-label="تعديل ' + esc(w.title || '') + '" title="تعديل">' + ICONS.pencil + '</button>' +
        '<button type="button" class="admin-icon-btn danger" data-admin-action="delete" data-id="' + esc(w.id) + '" aria-label="حذف ' + esc(w.title || '') + '" title="حذف">' + ICONS.trash + '</button>' +
      '</div>' +
    '</article>';
  }

  function renderWatchesTab() {
    const body = $('#adminBody');
    const q = A.search.trim().toLowerCase();
    const gf = A.genderFilter || 'all';
    const list = A.watches.filter(w => {
      if (gf !== 'all' && (w.gender || '') !== gf) return false;
      if (!q) return true;
      return [w.title, w.brand, w.category, GENDER_LABELS[w.gender], w.year].join(' ').toLowerCase().includes(q);
    });
    const gCount = g => A.watches.filter(w => (w.gender || '') === g).length;
    const gChips = '<div class="chips admin-gender-chips" role="tablist" aria-label="تصفية حسب الفئة">' +
      [['all', 'الكل'], ['men', 'رجالي'], ['women', 'نسائي']].map(item =>
        '<button type="button" class="chip' + (gf === item[0] ? ' active' : '') + '" data-admin-gender="' + item[0] + '" role="tab" aria-selected="' + (gf === item[0]) + '">' + item[1] +
        (item[0] === 'all' ? '' : ' <span class="chip-count">' + gCount(item[0]) + '</span>') + '</button>'
      ).join('') + '</div>';

    let content;
    if (A.loading) {
      content = '<div class="admin-loading">جارٍ التحميل…</div>';
    } else if (list.length === 0) {
      const none = A.watches.length === 0;
      content = '<div class="admin-empty">' +
        '<div class="admin-empty-icon" aria-hidden="true">' + ICONS.watch + '</div>' +
        '<h3>' + (none ? 'لا توجد ساعات بعد' : 'لا نتائج مطابقة') + '</h3>' +
        '<p>' + (none ? 'اضغط «إضافة ساعة» لإضافة أول قطعة إلى الموقع.' : 'جرّب كلمة بحث أخرى.') + '</p>' +
      '</div>';
    } else {
      content = '<div class="admin-watch-list">' + list.map(adminWatchRow).join('') + '</div>';
    }

    body.innerHTML =
      '<section class="admin-panel">' +
        tabsHtml('watches') +
        '<div class="admin-toolbar">' +
          '<div>' +
            '<h2>الساعات <span class="admin-count">' + A.watches.length + '</span></h2>' +
            '<p class="admin-hint">أضف الساعات وصورها، وعدّل التفاصيل أو احذف أي قطعة.</p>' +
          '</div>' +
          '<button class="admin-btn admin-btn-gold" type="button" data-admin-action="add">' + ICONS.plus + ' إضافة ساعة</button>' +
        '</div>' +
        '<div class="admin-search">' +
          '<input type="search" id="adminSearch" placeholder="ابحث في الساعات…" value="' + esc(A.search) + '" aria-label="بحث في الساعات">' +
        '</div>' +
        gChips +
        content +
      '</section>';

    const gbox = $('.admin-gender-chips', body);
    if (gbox) {
      gbox.addEventListener('click', (e) => {
        const b = e.target.closest('[data-admin-gender]');
        if (!b) return;
        A.genderFilter = b.getAttribute('data-admin-gender') || 'all';
        renderWatchesTab();
      });
    }

    const s = $('#adminSearch', body);
    let timer = null;
    s.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        A.search = s.value || '';
        const pos = s.selectionStart;
        renderWatchesTab();
        const s2 = $('#adminSearch');
        if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
      }, 160);
    });
  }

  /* ---------- Watch form ---------- */
  function startAdd() {
    cleanupDraftImages();
    A.view = 'form';
    A.editing = {
      id: null, title: '', brand: '', category: CATEGORIES[0] || 'فينتج', gender: '', year: '',
      price: '', status: 'available', description: '', movement: '', case_size: '',
      condition: '', featured: false, sort_order: 0
    };
    A.images = [];
    A.removedPaths = [];
    renderCurrent();
    const overlay = $('#adminOverlay');
    if (overlay) overlay.scrollTop = 0;
  }

  function startEdit(id) {
    const w = A.watches.find(x => String(x.id) === String(id));
    if (!w) return;
    cleanupDraftImages();
    A.view = 'form';
    A.editing = {
      id: w.id,
      title: w.title || '',
      brand: w.brand || '',
      category: w.category || '',
      gender: w.gender || '',
      year: w.year || '',
      price: (w.price === null || w.price === undefined) ? '' : String(w.price),
      status: w.status || 'available',
      description: w.description || '',
      movement: w.movement || '',
      case_size: w.case_size || '',
      condition: w.condition || '',
      featured: !!w.featured,
      sort_order: Number(w.sort_order) || 0
    };
    A.images = (Array.isArray(w.images) ? w.images : [])
      .filter(i => i && i.url)
      .map(i => ({ url: i.url, path: i.path || null, file: null }));
    A.removedPaths = [];
    renderCurrent();
    const overlay = $('#adminOverlay');
    if (overlay) overlay.scrollTop = 0;
  }

  function backToList() {
    cleanupDraftImages();
    A.view = 'list';
    A.editing = null;
    A.images = [];
    A.removedPaths = [];
    renderCurrent();
  }

  function renderForm() {
    const e = A.editing;
    if (!e) { backToList(); return; }
    const isNew = !e.id;
    const body = $('#adminBody');

    body.innerHTML =
      '<section class="admin-panel">' +
        '<div class="admin-form-head">' +
          '<button class="admin-back" type="button" data-admin-action="back">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
            ' رجوع إلى الساعات' +
          '</button>' +
        '</div>' +
        '<div class="admin-toolbar">' +
          '<div>' +
            '<h2>' + (isNew ? 'إضافة ساعة جديدة' : 'تعديل الساعة') + '</h2>' +
            '<p class="admin-hint">الحقول المعلّمة بـ * مطلوبة. الصور تُضغط تلقائياً قبل الرفع.</p>' +
          '</div>' +
        '</div>' +
        '<form id="watchForm" class="admin-form" novalidate>' +
          '<div class="form-grid">' +
            '<div class="field field-wide">' +
              '<label for="fTitle">عنوان الساعة *</label>' +
              '<input id="fTitle" type="text" maxlength="120" value="' + esc(e.title) + '" placeholder="مثال: ساعة سويسرية فينتج — السبعينات" required>' +
            '</div>' +
            '<div class="field">' +
              '<label for="fBrand">الماركة</label>' +
              '<input id="fBrand" type="text" maxlength="80" value="' + esc(e.brand) + '" placeholder="مثال: Seiko، Omega…">' +
            '</div>' +
            '<div class="field">' +
              '<label for="fCategory">القسم *</label>' +
              '<input id="fCategory" type="text" list="catList" maxlength="60" value="' + esc(e.category) + '" placeholder="اختر أو اكتب قسماً">' +
              '<datalist id="catList">' + CATEGORIES.map(c => '<option value="' + esc(c) + '"></option>').join('') + '</datalist>' +
            '</div>' +
            '<div class="field">' +
              '<label for="fGender">الفئة</label>' +
              '<select id="fGender">' +
                '<option value=""' + (!e.gender ? ' selected' : '') + '>غير محدد</option>' +
                '<option value="men"' + (e.gender === 'men' ? ' selected' : '') + '>رجالي</option>' +
                '<option value="women"' + (e.gender === 'women' ? ' selected' : '') + '>نسائي</option>' +
              '</select>' +
              '<small>تظهر الفئة على البطاقة وتُستخدم في تصفية الساعات.</small>' +
            '</div>' +
            '<div class="field">' +
              '<label for="fYear">السنة / الحقبة</label>' +
              '<input id="fYear" type="text" maxlength="40" value="' + esc(e.year) + '" placeholder="مثال: 1975 أو السبعينات">' +
            '</div>' +
            '<div class="field">' +
              '<label for="fPrice">السعر (دينار عراقي)</label>' +
              '<input id="fPrice" type="text" inputmode="numeric" dir="ltr" value="' + esc(e.price) + '" placeholder="اتركه فارغاً لعرض «السعر عند الطلب»">' +
            '</div>' +
            '<div class="field">' +
              '<label for="fStatus">الحالة</label>' +
              '<select id="fStatus">' +
                '<option value="available"' + (e.status === 'available' ? ' selected' : '') + '>متوفرة</option>' +
                '<option value="reserved"' + (e.status === 'reserved' ? ' selected' : '') + '>محجوزة</option>' +
                '<option value="sold"' + (e.status === 'sold' ? ' selected' : '') + '>مباعة</option>' +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="fSort">ترتيب العرض (الأصغر أولاً)</label>' +
              '<input id="fSort" type="number" step="1" dir="ltr" value="' + esc(e.sort_order) + '">' +
            '</div>' +
            '<div class="field">' +
              '<label for="fMovement">الحركة</label>' +
              '<input id="fMovement" type="text" maxlength="80" value="' + esc(e.movement) + '" placeholder="مثال: أوتوماتيك / كوارتز">' +
            '</div>' +
            '<div class="field">' +
              '<label for="fCase">قياس العلبة</label>' +
              '<input id="fCase" type="text" maxlength="40" value="' + esc(e.case_size) + '" placeholder="مثال: 38mm">' +
            '</div>' +
            '<div class="field">' +
              '<label for="fCondition">حالة القطعة</label>' +
              '<input id="fCondition" type="text" maxlength="80" value="' + esc(e.condition) + '" placeholder="مثال: ممتازة / مستعملة بحالة جيدة">' +
            '</div>' +
            '<div class="field field-wide">' +
              '<label for="fDescription">الوصف</label>' +
              '<textarea id="fDescription" rows="4" maxlength="2000" placeholder="اكتب وصفاً مختصراً عن الساعة: قصتها، تفاصيل المينا، السوار…">' + esc(e.description) + '</textarea>' +
            '</div>' +
          '</div>' +

          '<label class="check-line">' +
            '<input type="checkbox" id="fFeatured"' + (e.featured ? ' checked' : '') + '>' +
            '<span>عرض الساعة في قسم «قطع مميزة» في الصفحة الرئيسية</span>' +
          '</label>' +

          '<div class="form-section">' +
            '<div class="form-section-head">' +
              '<h3>صور الساعة</h3>' +
              '<p class="admin-hint">الصورة الأولى تظهر في البطاقة. اضغط على أي صورة لجعلها الرئيسية.</p>' +
            '</div>' +
            '<div class="img-drop" id="imgDrop">' +
              '<input type="file" id="imgInput" accept="image/*" multiple hidden>' +
              '<button type="button" class="img-add-btn" id="imgAddBtn">' +
                ICONS.plus +
                '<span>اختر صوراً</span>' +
                '<small>أو اسحب الصور وأفلتها هنا — JPG / PNG / WebP</small>' +
              '</button>' +
            '</div>' +
            '<div class="img-manager" id="imgManager"></div>' +
          '</div>' +

          '<div class="admin-form-actions">' +
            '<button class="admin-btn admin-btn-gold" type="submit" id="saveWatchBtn">' + (isNew ? 'إضافة الساعة' : 'حفظ التعديلات') + '</button>' +
            '<button class="admin-btn admin-btn-ghost" type="button" data-admin-action="back">إلغاء</button>' +
          '</div>' +
        '</form>' +
      '</section>';

    renderImageManager();
    bindFormEvents();
  }

  function renderImageManager() {
    const box = $('#imgManager');
    if (!box) return;
    if (!A.images.length) {
      box.innerHTML = '<p class="img-empty">لم تُضف صوراً بعد.</p>';
      return;
    }
    box.innerHTML = A.images.map((im, i) => (
      '<div class="img-item' + (im.file ? ' is-new' : '') + '">' +
        '<button type="button" class="img-main-btn" data-img-main="' + i + '" title="اجعلها الصورة الرئيسية" aria-label="اجعل الصورة ' + (i + 1) + ' رئيسية">' +
          '<img src="' + esc(im.file ? im.preview : im.url) + '" alt="">' +
        '</button>' +
        '<span class="img-badge">' + (i === 0 ? 'الرئيسية' : (im.file ? 'جديدة' : '')) + '</span>' +
        '<button type="button" class="img-remove" data-img-remove="' + i + '" aria-label="إزالة الصورة ' + (i + 1) + '">×</button>' +
      '</div>'
    )).join('');
  }

  function addFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => f && f.type && f.type.startsWith('image/'));
    if (!files.length) {
      if (fileList && fileList.length) toast('اختر ملفات صور فقط');
      return;
    }
    let added = 0;
    for (const f of files) {
      if (A.images.length >= MAX_IMAGES) {
        toast('يمكن إضافة ' + MAX_IMAGES + ' صور كحد أقصى للساعة');
        break;
      }
      if (f.size > 25 * 1024 * 1024) {
        toast('الصورة «' + f.name + '» كبيرة جداً (الحد 25 ميغابايت)');
        continue;
      }
      A.images.push({ file: f, url: null, path: null, preview: URL.createObjectURL(f) });
      added++;
    }
    if (added) renderImageManager();
  }

  function removeImage(i) {
    const im = A.images[i];
    if (!im) return;
    if (!im.file && im.path) A.removedPaths.push(im.path);
    if (im.preview) { try { URL.revokeObjectURL(im.preview); } catch (e) {} }
    A.images.splice(i, 1);
    renderImageManager();
  }

  function setMainImage(i) {
    if (i <= 0 || i >= A.images.length) return;
    const im = A.images.splice(i, 1)[0];
    A.images.unshift(im);
    renderImageManager();
  }

  function bindFormEvents() {
    const form = $('#watchForm');
    if (!form) return;

    form.addEventListener('submit', saveWatch);

    const input = $('#imgInput', form);
    const addBtn = $('#imgAddBtn', form);
    const drop = $('#imgDrop', form);
    const manager = $('#imgManager', form);

    addBtn.addEventListener('click', () => input.click());
    input.addEventListener('change', () => {
      addFiles(input.files);
      input.value = '';
    });

    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.add('dragover');
    }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, (e) => {
      e.preventDefault();
      drop.classList.remove('dragover');
    }));
    drop.addEventListener('drop', (e) => {
      addFiles(e.dataTransfer && e.dataTransfer.files);
    });

    manager.addEventListener('click', (e) => {
      const rm = e.target.closest('[data-img-remove]');
      if (rm) { removeImage(Number(rm.getAttribute('data-img-remove'))); return; }
      const mn = e.target.closest('[data-img-main]');
      if (mn) setMainImage(Number(mn.getAttribute('data-img-main')));
    });
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function loadViaImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        close: () => { try { URL.revokeObjectURL(url); } catch (e) {} }
      });
      img.onerror = () => {
        try { URL.revokeObjectURL(url); } catch (e) {}
        reject(new Error('تعذّر قراءة الصورة «' + file.name + '». جرّب صيغة JPG أو PNG أو WebP.'));
      };
      img.src = url;
    });
  }

  async function loadImageSource(file) {
    if (typeof createImageBitmap === 'function') {
      try {
        const bmp = await createImageBitmap(file);
        return {
          source: bmp,
          width: bmp.width,
          height: bmp.height,
          close: () => { try { bmp.close(); } catch (e) {} }
        };
      } catch (e) { /* fall back to <img> */ }
    }
    return loadViaImage(file);
  }

  async function compressImage(file) {
    if (file.type === 'image/gif') return file;
    const src = await loadImageSource(file);
    try {
      const max = 1500;
      const scale = Math.min(1, max / Math.max(src.width, src.height));
      const w = Math.max(1, Math.round(src.width * scale));
      const h = Math.max(1, Math.round(src.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src.source, 0, 0, w, h);
      let blob = await new Promise(r => canvas.toBlob(r, 'image/webp', 0.82));
      if (!blob || blob.type !== 'image/webp') {
        blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.86));
      }
      return blob || file;
    } finally {
      src.close();
    }
  }

  async function saveWatch(e) {
    e.preventDefault();
    if (A.saving || !A.editing) return;
    const form = $('#watchForm');
    const val = (id) => {
      const node = $('#' + id, form);
      return node ? node.value.trim() : '';
    };

    const title = val('fTitle');
    const category = val('fCategory') || CATEGORIES[0] || 'فينتج';
    const priceRaw = val('fPrice').replace(/[,\s\u066C]/g, '');
    const sortRaw = val('fSort');
    const sort_order = sortRaw ? (parseInt(sortRaw, 10) || 0) : 0;

    if (!title) { toast('اكتب عنوان الساعة'); const n = $('#fTitle', form); if (n) n.focus(); return; }
    if (priceRaw && !/^\d+$/.test(priceRaw)) { toast('السعر يجب أن يكون رقماً بدون حروف'); const n = $('#fPrice', form); if (n) n.focus(); return; }

    const btn = $('#saveWatchBtn', form);
    const btnLabel = A.editing.id ? 'حفظ التعديلات' : 'إضافة الساعة';
    if (btn) { btn.disabled = true; btn.textContent = 'جارٍ الحفظ…'; }
    A.saving = true;
    const uploadedPaths = [];
    let token = null;

    try {
      token = await requireToken();
      const watchId = A.editing.id || makeId();
      const images = [];
      for (let i = 0; i < A.images.length; i++) {
        const im = A.images[i];
        if (im.file) {
          const blob = await compressImage(im.file);
          const ext = blob.type === 'image/png' ? 'png' : (blob.type === 'image/gif' ? 'gif' : 'webp');
          const path = 'watches/' + watchId + '/' + Date.now() + '-' + i + '.' + ext;
          const uploaded = await api.uploadImage(blob, path, token);
          uploadedPaths.push(uploaded.path);
          images.push({ url: uploaded.url, path: uploaded.path });
        } else if (im.url) {
          images.push({ url: im.url, path: im.path || null });
        }
      }

      const payload = {
        id: A.editing.id || null,
        title: title,
        brand: val('fBrand'),
        category: category,
        gender: val('fGender'),
        year: val('fYear'),
        price: priceRaw ? Number(priceRaw) : null,
        status: val('fStatus') || 'available',
        description: val('fDescription'),
        movement: val('fMovement'),
        case_size: val('fCase'),
        condition: val('fCondition'),
        images: images,
        featured: $('#fFeatured', form).checked,
        sort_order: sort_order
      };

      await api.rpc('admin_save_watch', { p_watch: payload }, token);

      if (A.removedPaths.length) {
        try { await api.deleteImages(A.removedPaths, token); } catch (err) { console.warn('image cleanup failed', err); }
      }

      toast(A.editing.id ? 'تم حفظ التعديلات' : 'تمت إضافة الساعة بنجاح');
      cleanupDraftImages();
      A.view = 'list';
      A.editing = null;
      A.images = [];
      A.removedPaths = [];
      await loadAdminData();
      VW.refresh();
    } catch (err) {
      console.error(err);
      if (uploadedPaths.length && token) {
        try { await api.deleteImages(uploadedPaths, token); } catch (e2) {}
      }
      if (btn) { btn.disabled = false; btn.textContent = btnLabel; }
      if (await handleAuthError(err)) return;
      toast(err.message || 'تعذّر حفظ الساعة');
    } finally {
      A.saving = false;
    }
  }

  /* ---------- Delete ---------- */
  function confirmDialog(title, text, okLabel) {
    return new Promise(resolve => {
      const wrap = document.createElement('div');
      wrap.className = 'admin-confirm';
      wrap.innerHTML =
        '<div class="admin-confirm-back" data-cancel></div>' +
        '<div class="admin-confirm-box" role="alertdialog" aria-modal="true">' +
          '<h3>' + esc(title) + '</h3>' +
          '<p>' + esc(text) + '</p>' +
          '<div class="admin-confirm-actions">' +
            '<button type="button" class="admin-btn admin-btn-danger" data-ok>' + esc(okLabel || 'حذف') + '</button>' +
            '<button type="button" class="admin-btn admin-btn-ghost" data-cancel>إلغاء</button>' +
          '</div>' +
        '</div>';
      const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); finish(false); } };
      const finish = (val) => {
        document.removeEventListener('keydown', onKey, true);
        wrap.remove();
        resolve(val);
      };
      wrap.addEventListener('click', (e) => {
        if (e.target.closest('[data-ok]')) finish(true);
        else if (e.target.closest('[data-cancel]')) finish(false);
      });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(wrap);
      const ok = $('[data-ok]', wrap);
      if (ok) ok.focus();
    });
  }

  async function deleteWatch(id) {
    const w = A.watches.find(x => String(x.id) === String(id));
    if (!w) return;
    const ok = await confirmDialog('حذف الساعة', 'سيتم حذف «' + (w.title || '') + '» وجميع صورها نهائياً. لا يمكن التراجع عن هذا الإجراء.', 'حذف نهائي');
    if (!ok) return;
    try {
      const token = await requireToken();
      await api.rpc('admin_delete_watch', { p_id: w.id }, token);
      const paths = (Array.isArray(w.images) ? w.images : []).map(i => i && i.path).filter(Boolean);
      if (paths.length) {
        try { await api.deleteImages(paths, token); } catch (e) { console.warn('image cleanup failed', e); }
      }
      toast('تم حذف الساعة');
      await loadAdminData();
      VW.refresh();
    } catch (err) {
      console.error(err);
      if (await handleAuthError(err)) return;
      toast(err.message || 'تعذّر حذف الساعة');
    }
  }

  /* ---------- Settings ---------- */
  function renderSettingsTab() {
    const s = A.settings || {};
    const g = (k) => s[k] || '';
    const body = $('#adminBody');
    body.innerHTML =
      '<section class="admin-panel">' +
        tabsHtml('settings') +
        '<div class="admin-toolbar">' +
          '<div>' +
            '<h2>إعدادات الموقع</h2>' +
            '<p class="admin-hint">اسم المتجر ووسائل التواصل التي تظهر للزوار في الصفحة.</p>' +
          '</div>' +
        '</div>' +
        '<form id="settingsForm" class="admin-form" novalidate>' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label for="sName">اسم المتجر (إنجليزي)</label>' +
              '<input id="sName" type="text" maxlength="60" dir="ltr" value="' + esc(g('store_name')) + '" placeholder="Vintage Watch">' +
            '</div>' +
            '<div class="field">' +
              '<label for="sNameAr">اسم المتجر (عربي)</label>' +
              '<input id="sNameAr" type="text" maxlength="60" value="' + esc(g('store_name_ar')) + '" placeholder="فينتج ووتش">' +
            '</div>' +
            '<div class="field field-wide">' +
              '<label for="sTagline">العبارة التعريفية</label>' +
              '<input id="sTagline" type="text" maxlength="160" value="' + esc(g('tagline')) + '">' +
            '</div>' +
            '<div class="field field-wide">' +
              '<label for="sAbout">نبذة عن المتجر</label>' +
              '<textarea id="sAbout" rows="4" maxlength="1000">' + esc(g('about')) + '</textarea>' +
            '</div>' +
            '<div class="field">' +
              '<label for="sWhats">رقم واتساب</label>' +
              '<input id="sWhats" type="tel" inputmode="tel" dir="ltr" maxlength="20" value="' + esc(g('whatsapp')) + '" placeholder="07701234567 أو 9647701234567">' +
              '<small>اتركه فارغاً لإخفاء أزرار واتساب من الموقع.</small>' +
            '</div>' +
            '<div class="field">' +
              '<label for="sIg">حساب إنستغرام</label>' +
              '<input id="sIg" type="text" dir="ltr" maxlength="120" value="' + esc(g('instagram')) + '" placeholder="@username أو رابط كامل">' +
            '</div>' +
            '<div class="field">' +
              '<label for="sPhone">رقم هاتف إضافي</label>' +
              '<input id="sPhone" type="tel" inputmode="tel" dir="ltr" maxlength="30" value="' + esc(g('phone')) + '" placeholder="اختياري">' +
            '</div>' +
            '<div class="field">' +
              '<label for="sLoc">الموقع / العنوان</label>' +
              '<input id="sLoc" type="text" maxlength="120" value="' + esc(g('location')) + '" placeholder="مثال: بغداد — الشورجة">' +
            '</div>' +
          '</div>' +
          '<div class="admin-form-actions">' +
            '<button class="admin-btn admin-btn-gold" type="submit" id="saveSettingsBtn">حفظ الإعدادات</button>' +
          '</div>' +
        '</form>' +
        '<div class="admin-toolbar admin-toolbar-sub">' +
          '<div>' +
            '<h2>حساب المدير</h2>' +
            '<p class="admin-hint">حساب الدخول: <span dir="ltr">' + esc(A.email || '') + '</span> — غيّر كلمة السر من هنا عند الحاجة.</p>' +
          '</div>' +
        '</div>' +
        '<form id="passwordForm" class="admin-form" novalidate>' +
          '<div class="form-grid">' +
            '<div class="field">' +
              '<label for="pNew">كلمة السر الجديدة</label>' +
              '<input id="pNew" type="password" dir="ltr" autocomplete="new-password" placeholder="8 أحرف على الأقل">' +
            '</div>' +
            '<div class="field">' +
              '<label for="pNew2">تأكيد كلمة السر</label>' +
              '<input id="pNew2" type="password" dir="ltr" autocomplete="new-password">' +
            '</div>' +
          '</div>' +
          '<div class="admin-form-actions">' +
            '<button class="admin-btn admin-btn-ghost" type="submit" id="savePassBtn">تغيير كلمة السر</button>' +
          '</div>' +
        '</form>' +
      '</section>';

    const form = $('#settingsForm', body);
    form.addEventListener('submit', saveSettings);
    const pform = $('#passwordForm', body);
    pform.addEventListener('submit', savePassword);
  }

  async function savePassword(e) {
    e.preventDefault();
    const form = $('#passwordForm');
    const n1 = $('#pNew', form);
    const n2 = $('#pNew2', form);
    const btn = $('#savePassBtn', form);
    const p1 = n1.value;
    const p2 = n2.value;
    if (p1.length < 8) { toast('كلمة السر يجب أن تكون 8 أحرف على الأقل'); n1.focus(); return; }
    if (p1 !== p2) { toast('كلمتا السر غير متطابقتين'); n2.focus(); return; }
    btn.disabled = true;
    btn.textContent = 'جارٍ التغيير…';
    try {
      await VW.auth.changePassword(p1);
      n1.value = '';
      n2.value = '';
      toast('تم تغيير كلمة السر');
    } catch (err) {
      console.error(err);
      if (await handleAuthError(err)) return;
      toast(err.message || 'تعذّر تغيير كلمة السر');
    } finally {
      btn.disabled = false;
      btn.textContent = 'تغيير كلمة السر';
    }
  }

  async function saveSettings(e) {
    e.preventDefault();
    const form = $('#settingsForm');
    const val = (id) => {
      const node = $('#' + id, form);
      return node ? node.value.trim() : '';
    };
    const whatsapp = val('sWhats');
    if (whatsapp && !/^[+\d\s()-]{7,20}$/.test(whatsapp)) {
      toast('رقم واتساب غير صحيح. مثال: 07701234567');
      const n = $('#sWhats', form);
      if (n) n.focus();
      return;
    }
    const data = {
      store_name: val('sName') || (A.settings.store_name || 'Vintage Watch'),
      store_name_ar: val('sNameAr') || (A.settings.store_name_ar || 'فينتج ووتش'),
      tagline: val('sTagline'),
      about: val('sAbout'),
      whatsapp: whatsapp,
      instagram: val('sIg'),
      phone: val('sPhone'),
      location: val('sLoc')
    };
    const btn = $('#saveSettingsBtn', form);
    if (btn) { btn.disabled = true; btn.textContent = 'جارٍ الحفظ…'; }
    try {
      const token = await requireToken();
      const saved = await api.rpc('admin_save_settings', { p_data: data }, token);
      A.settings = saved || data;
      toast('تم حفظ الإعدادات');
      VW.refresh();
    } catch (err) {
      console.error(err);
      if (await handleAuthError(err)) return;
      toast(err.message || 'تعذّر حفظ الإعدادات');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'حفظ الإعدادات'; }
    }
  }

  /* ---------- Events ---------- */
  function bindRootEvents() {
    const root = $('#adminRoot');
    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        A.tab = tabBtn.getAttribute('data-tab') === 'settings' ? 'settings' : 'watches';
        A.view = 'list';
        renderCurrent();
        return;
      }
      const btn = e.target.closest('[data-admin-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-admin-action');
      const id = btn.getAttribute('data-id');
      if (action === 'view-site') closeAdmin();
      else if (action === 'logout') logout();
      else if (action === 'add') startAdd();
      else if (action === 'edit') startEdit(id);
      else if (action === 'delete') deleteWatch(id);
      else if (action === 'back') backToList();
    });
  }

  function init() {
    ensureOverlay();
    bindRootEvents();
    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#admin') openAdmin();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.VWAdmin = { open: openAdmin, close: closeAdmin };
})();
