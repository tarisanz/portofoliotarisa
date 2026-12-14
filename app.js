
// ============================================================================
// 1. DATA DUMMY AWAL
// ============================================================================

const DUMMY_PORTFOLIOS = [
  {
    id: 'dummy-1',
    title: 'Skema Relasi Database Arsip Analisis Novel',
    category: 'Backend & Data Analysis',
    summary: 'Perancangan struktur tabel relasional untuk memetakan tokoh, alur konflik, dan hubungan sebab-akibat pada dataset novel fiksi.',
    content: 'Proyek ini merupakan eksperimen perancangan database untuk Modular Knowledge & Reading Analytics System.\n\nSetiap novel dipecah menjadi entitas Bab, Karakter, dan Titik Konflik agar pola perkembangan cerita dapat ditelusuri menggunakan query relasional.',
    image_url: '',
    created_at: '2026-12-01T08:00:00Z'
  },
  {
    id: 'dummy-2',
    title: 'Peta Sebab-Akibat Konflik: Studi Alur Novel Misteri',
    category: 'Analisis Alur Novel',
    summary: 'Bedah struktur narasi tiga babak dan pelacakan petunjuk dari bab pembuka hingga resolusi akhir.',
    content: 'Setiap adegan penting dicatat berdasarkan pemicu konflik, keputusan tokoh utama, dan dampaknya terhadap babak berikutnya.',
    image_url: '',
    created_at: '2026-12-05T10:30:00Z'
  },
  {
    id: 'dummy-3',
    title: 'Pipeline Pembersihan & Statistik Dataset Bacaan',
    category: 'Data & Problem Solving',
    summary: 'Eksperimen mengolah catatan bacaan menjadi ringkasan statistik jumlah halaman, durasi baca, dan distribusi tema cerita.',
    content: 'Melalui normalisasi kategori dan validasi format data, dataset bacaan dapat diubah menjadi ringkasan statistik yang mudah dievaluasi.',
    image_url: '',
    created_at: '2026-12-10T14:15:00Z'
  }
];

// ============================================================================
// 2. KONFIGURASI SUPABASE
// ============================================================================

// URL diperbaiki: tidak boleh ada tanda ; di dalam URL.
const SUPABASE_URL = 'https://xrxqyovrfusvwsiawzju.supabase.co';

const SUPABASE_ANON_KEY = 'sb_publishable_w-qWOs9Qa8J7BMgJCRmvwA_mBtRZL-e';

const FALLBACK_IMAGE_URL = 'https://placehold.co/600x400';

const DUMMY_STORAGE_KEY = 'tarisa_cms_dummy_portfolios';
const DUMMY_SESSION_KEY = 'tarisa_cms_dummy_session';

const DUMMY_ADMIN_EMAIL = 'admin@tarisa.dev';
const DUMMY_ADMIN_PASSWORD = 'admin123';

let supabaseClient = null;
let currentPortfolios = [];

// Periksa konfigurasi Supabase.
function isSupabaseConfigured() {
  return (
    SUPABASE_URL.startsWith('https://') &&
    SUPABASE_ANON_KEY.length > 0 &&
    !SUPABASE_URL.includes('YOUR_SUPABASE_URL')
  );
}

// Membuat koneksi Supabase.
function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (supabaseClient) {
    return supabaseClient;
  }

  if (
    typeof window.supabase === 'undefined' ||
    typeof window.supabase.createClient !== 'function'
  ) {
    throw new Error(
      'Library Supabase belum dimuat. Periksa koneksi internet dan CDN Supabase.'
    );
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  return supabaseClient;
}

// ============================================================================
// 3. PENYIMPANAN DATA DUMMY
// ============================================================================

function loadDummyPortfolios() {
  try {
    const raw = localStorage.getItem(DUMMY_STORAGE_KEY);

    if (!raw) {
      localStorage.setItem(
        DUMMY_STORAGE_KEY,
        JSON.stringify(DUMMY_PORTFOLIOS)
      );

      return [...DUMMY_PORTFOLIOS];
    }

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed
      : [...DUMMY_PORTFOLIOS];

  } catch (error) {
    console.error('Gagal membaca data dummy:', error);
    return [...DUMMY_PORTFOLIOS];
  }
}

function saveDummyPortfolios(items) {
  try {
    localStorage.setItem(
      DUMMY_STORAGE_KEY,
      JSON.stringify(items)
    );
  } catch (error) {
    console.error('Gagal menyimpan data dummy:', error);
    throw new Error('Penyimpanan browser tidak tersedia.');
  }
}

// ============================================================================
// 4. GAMBAR FALLBACK
// ============================================================================

function applyImageWithFallback(imgElement, rawUrl, altText) {
  if (!imgElement) return;

  const cleanUrl =
    typeof rawUrl === 'string'
      ? rawUrl.trim()
      : '';

  imgElement.alt = altText || 'Sampul karya';

  imgElement.onerror = function () {
    if (imgElement.dataset.fallbackApplied === 'true') {
      return;
    }

    imgElement.dataset.fallbackApplied = 'true';
    imgElement.src = FALLBACK_IMAGE_URL;
  };

  imgElement.dataset.fallbackApplied = 'false';

  imgElement.src = cleanUrl || FALLBACK_IMAGE_URL;
}

// ============================================================================
// 5. FUNGSI DATABASE
// ============================================================================

// READ: Mengambil seluruh konten.
async function fetchPortfolios() {
  const client = getSupabaseClient();

  if (client) {
    const { data, error } = await client
      .from('portfolios')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  return loadDummyPortfolios();
}

// CREATE: Menambahkan konten baru.
async function createPortfolio(newItem) {
  const client = getSupabaseClient();

  if (client) {
    const { data, error } = await client
      .from('portfolios')
      .insert([newItem])
      .select();

    if (error) {
      throw new Error(error.message);
    }

    return data?.[0] || newItem;
  }

  const items = loadDummyPortfolios();

  const createdItem = {
    id: 'dummy-' + Date.now(),
    ...newItem,
    created_at: new Date().toISOString()
  };

  saveDummyPortfolios([
    createdItem,
    ...items
  ]);

  return createdItem;
}

// DELETE: Menghapus konten berdasarkan ID.
async function deletePortfolio(id) {
  const client = getSupabaseClient();

  if (client) {
    const { error } = await client
      .from('portfolios')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return true;
  }

  const items = loadDummyPortfolios();

  saveDummyPortfolios(
    items.filter(item => item.id !== id)
  );

  return true;
}

// ============================================================================
// 6. AUTENTIKASI ADMIN
// ============================================================================

// Memeriksa sesi login.
async function checkAuthSession() {
  const client = getSupabaseClient();

  if (client) {
    const { data, error } = await client.auth.getSession();

    if (error) {
      throw new Error(error.message);
    }

    return data.session || null;
  }

  try {
    const rawSession = sessionStorage.getItem(
      DUMMY_SESSION_KEY
    );

    return rawSession
      ? JSON.parse(rawSession)
      : null;

  } catch (error) {
    console.error('Gagal membaca sesi:', error);
    return null;
  }
}

// LOGIN ADMIN.
async function signInAdmin(email, password) {
  const client = getSupabaseClient();

  if (client) {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password: password
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.session) {
      throw new Error('Login berhasil tetapi sesi tidak ditemukan.');
    }

    return data.session;
  }

  // Login dummy untuk pengujian tanpa Supabase.
  if (
    email.trim() === DUMMY_ADMIN_EMAIL &&
    password === DUMMY_ADMIN_PASSWORD
  ) {
    const dummySession = {
      user: {
        email: DUMMY_ADMIN_EMAIL
      },
      mode: 'dummy'
    };

    sessionStorage.setItem(
      DUMMY_SESSION_KEY,
      JSON.stringify(dummySession)
    );

    return dummySession;
  }

  throw new Error('Email atau password dummy tidak sesuai.');
}

// LOGOUT ADMIN.
async function signOutAdmin() {
  const client = getSupabaseClient();

  if (client) {
    const { error } = await client.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  sessionStorage.removeItem(DUMMY_SESSION_KEY);
}

// ============================================================================
// 7. HALAMAN PUBLIK
// ============================================================================

// Konversi angka menjadi angka Romawi untuk penomoran bab Pensieve.
function toRomanNumeral(num) {
  const numerals = [
    ['M', 1000], ['CM', 900], ['D', 500], ['CD', 400],
    ['C', 100], ['XC', 90], ['L', 50], ['XL', 40],
    ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]
  ];
  let remaining = Math.max(1, num);
  let result = '';
  for (const [symbol, value] of numerals) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
}

// Menentukan warna asrama Hogwarts berdasarkan kategori konten.
function getHouseBadgeClass(category) {
  const lower = (category || '').toLowerCase();
  if (lower.includes('backend') || lower.includes('database') || lower.includes('sistem')) {
    return 'badge-slytherin';
  }
  if (lower.includes('novel') || lower.includes('alur') || lower.includes('cerita')) {
    return 'badge-gryffindor';
  }
  if (lower.includes('data') || lower.includes('ui') || lower.includes('riset') || lower.includes('problem')) {
    return 'badge-ravenclaw';
  }
  return 'badge-hufflepuff';
}

// Memisahkan judul utama dan baris "Karya: ..." agar tampil di baris berbeda.
function renderFormattedTitle(targetEl, rawTitle) {
  const text = (rawTitle || 'Tanpa Judul').trim();
  targetEl.textContent = '';

  let mainTitle = text;
  let authorLine = '';

  if (text.includes('\n')) {
    const lines = text
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);
    mainTitle = lines[0] || 'Tanpa Judul';
    authorLine = lines.slice(1).join(' ');
  } else {
    const match = text.match(
      /^(.*?)\s*(?:[-–—|,(]\s*)?((?:karya|oleh)\s*:\s*.+)$/i
    );
    if (match && match[1].trim()) {
      mainTitle = match[1].replace(/[\s\-–—|,(]+$/, '').trim();
      authorLine = match[2].replace(/\)+$/, '').trim();
    }
  }

  const mainSpan = document.createElement('span');
  mainSpan.className = 'title-main';
  mainSpan.textContent = mainTitle;
  targetEl.appendChild(mainSpan);

  if (authorLine) {
    const authorSpan = document.createElement('span');
    authorSpan.className = 'title-author';
    authorSpan.textContent = authorLine;
    targetEl.appendChild(authorSpan);
  }
}

// Membuka modal detail.
function openDetailModal(item) {
  const modal = document.getElementById('detail-modal');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalContentBody = document.getElementById('modal-content-body');

  if (
    !modal ||
    !modalImage ||
    !modalCategory ||
    !modalTitle ||
    !modalContentBody
  ) {
    return;
  }

  applyImageWithFallback(
    modalImage,
    item.image_url,
    item.title
  );

  modalCategory.className = 'house-badge ' + getHouseBadgeClass(item.category);
  modalCategory.textContent = item.category || 'Umum';
  renderFormattedTitle(modalTitle, item.title);
  modalContentBody.textContent =
    item.content || item.summary || '';

  modal.classList.remove('hidden');
}

// Menutup modal.
function closeDetailModal() {
  const modal = document.getElementById('detail-modal');

  if (modal) {
    modal.classList.add('hidden');
  }
}

// Menampilkan daftar portofolio.
function renderPublicPortfolios(items) {
  const portfolioGrid = document.getElementById('portfolio-grid');

  if (!portfolioGrid) return;

  portfolioGrid.innerHTML = '';

  if (!items.length) {
    const emptyMsg = document.createElement('p');

    emptyMsg.className = 'empty-state';
    emptyMsg.textContent =
      'Belum ada karya atau catatan analisis yang dipublikasikan.';

    portfolioGrid.appendChild(emptyMsg);
    return;
  }

  items.forEach((item, index) => {
    const card = document.createElement('article');

    card.className = 'hp-project-card portfolio-card ink-reveal';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute(
      'aria-label',
      `Baca detail ${item.title}`
    );

    const numeralEl = document.createElement('span');
    numeralEl.className = 'roman-numeral';
    numeralEl.setAttribute('aria-hidden', 'true');
    numeralEl.textContent = toRomanNumeral(index + 1);

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'portfolio-card-media';

    const img = document.createElement('img');
    img.className = 'portfolio-card-img';

    applyImageWithFallback(
      img,
      item.image_url,
      item.title
    );

    mediaWrap.appendChild(img);

    const body = document.createElement('div');
    body.className = 'portfolio-card-body';

    const categoryBadge = document.createElement('span');
    categoryBadge.className = 'house-badge ' + getHouseBadgeClass(item.category);
    categoryBadge.textContent = item.category || 'Umum';

    const titleEl = document.createElement('h3');
    titleEl.className = 'portfolio-card-title';
    renderFormattedTitle(titleEl, item.title);

    const summaryEl = document.createElement('p');
    summaryEl.className = 'portfolio-card-summary';
    summaryEl.textContent = item.summary || '';

    body.appendChild(categoryBadge);
    body.appendChild(titleEl);
    body.appendChild(summaryEl);

    card.appendChild(numeralEl);
    card.appendChild(mediaWrap);
    card.appendChild(body);

    card.addEventListener('click', () => {
      openDetailModal(item);
    });

    card.addEventListener('keydown', event => {
      if (
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        openDetailModal(item);
      }
    });

    portfolioGrid.appendChild(card);
  });

  observeInkRevealElements();
}

// Inisialisasi halaman publik.
async function initPublicPage() {
  const portfolioGrid = document.getElementById('portfolio-grid');

  if (!portfolioGrid) return;

  const modalCloseBtn =
    document.getElementById('modal-close-btn');

  const modalBackdrop =
    document.getElementById('modal-backdrop');

  const detailModal =
    document.getElementById('detail-modal');

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener(
      'click',
      closeDetailModal
    );
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener(
      'click',
      closeDetailModal
    );
  }

  if (detailModal) {
    document.addEventListener('keydown', event => {
      if (
        event.key === 'Escape' &&
        !detailModal.classList.contains('hidden')
      ) {
        closeDetailModal();
      }
    });
  }

  try {
    currentPortfolios = await fetchPortfolios();

    renderPublicPortfolios(currentPortfolios);

  } catch (error) {
    console.error('Public page error:', error);

    portfolioGrid.innerHTML = '';

    const errorEl = document.createElement('p');

    errorEl.className = 'feedback-error';
    errorEl.textContent =
      'Gagal memuat data portofolio: ' + error.message;

    portfolioGrid.appendChild(errorEl);
  }
}

// ============================================================================
// 8. DASHBOARD ADMIN
// ============================================================================

// Mengatur tampilan login dan dashboard.
function toggleAdminView(session) {
  const loginSection =
    document.getElementById('login-section');

  const cmsDashboard =
    document.getElementById('cms-dashboard');

  const cmsUserInfo =
    document.getElementById('cms-user-info');

  if (!loginSection || !cmsDashboard) return;

  if (session) {
    loginSection.classList.add('hidden');
    cmsDashboard.classList.remove('hidden');

    if (
      cmsUserInfo &&
      session.user &&
      session.user.email
    ) {
      cmsUserInfo.textContent =
        'Masuk sebagai: ' + session.user.email;
    }

  } else {
    cmsDashboard.classList.add('hidden');
    loginSection.classList.remove('hidden');
  }
}

// Menampilkan daftar konten di dashboard.
function renderAdminContentList(items) {
  const listContainer =
    document.getElementById('admin-content-list');

  if (!listContainer) return;

  listContainer.innerHTML = '';

  if (!items.length) {
    const emptyMsg = document.createElement('p');

    emptyMsg.className = 'empty-state';
    emptyMsg.textContent = 'Belum ada konten di database.';

    listContainer.appendChild(emptyMsg);
    return;
  }

  items.forEach(item => {
    const row = document.createElement('article');
    row.className = 'admin-item';

    const info = document.createElement('div');
    info.className = 'admin-item-info';

    const badge = document.createElement('span');
    badge.className = 'house-badge ' + getHouseBadgeClass(item.category);
    badge.textContent = item.category || 'Umum';

    const title = document.createElement('h3');
    renderFormattedTitle(title, item.title);

    const summary = document.createElement('p');
    summary.textContent = item.summary || '';

    info.appendChild(badge);
    info.appendChild(title);
    info.appendChild(summary);

    const deleteBtn = document.createElement('button');

    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-danger';
    deleteBtn.textContent = 'Hapus';

    deleteBtn.addEventListener('click', async () => {
      if (!confirm('Yakin ingin menghapus konten ini?')) {
        return;
      }

      deleteBtn.disabled = true;

      try {
        await deletePortfolio(item.id);
        await refreshAdminContentList();

      } catch (error) {
        alert('Gagal menghapus konten: ' + error.message);
        deleteBtn.disabled = false;
      }
    });

    row.appendChild(info);
    row.appendChild(deleteBtn);

    listContainer.appendChild(row);
  });
}

// Memuat ulang daftar konten.
async function refreshAdminContentList() {
  const listContainer =
    document.getElementById('admin-content-list');

  if (!listContainer) return;

  try {
    currentPortfolios = await fetchPortfolios();

    renderAdminContentList(currentPortfolios);

  } catch (error) {
    console.error('Admin list error:', error);

    listContainer.innerHTML = '';

    const errEl = document.createElement('p');

    errEl.className = 'feedback-error';
    errEl.textContent =
      'Gagal memuat daftar konten: ' + error.message;

    listContainer.appendChild(errEl);
  }
}

// ============================================================================
// 9. INISIALISASI HALAMAN ADMIN
// ============================================================================

async function initAdminPage() {
  const loginSection =
    document.getElementById('login-section');

  const cmsDashboard =
    document.getElementById('cms-dashboard');

  if (!loginSection || !cmsDashboard) return;

  const loginForm =
    document.getElementById('login-form');

  const loginError =
    document.getElementById('login-error');

  const loginButton =
    document.getElementById('login-submit-btn');

  const logoutBtn =
    document.getElementById('logout-btn');

  const addContentForm =
    document.getElementById('add-content-form');

  const formFeedback =
    document.getElementById('form-feedback');

  // AUTH GUARD.
  try {
    const session = await checkAuthSession();

    toggleAdminView(session);

    if (session) {
      await refreshAdminContentList();
    }

  } catch (error) {
    console.error('Auth session error:', error);

    toggleAdminView(null);

    if (loginError) {
      loginError.textContent =
        'Gagal memeriksa sesi: ' + error.message;

      loginError.classList.remove('hidden');
    }
  }

  // LOGIN FORM.
  if (loginForm) {
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();

      if (loginError) {
        loginError.classList.add('hidden');
        loginError.textContent = '';
      }

      const emailInput =
        document.getElementById('login-email');

      const passwordInput =
        document.getElementById('login-password');

      const email = emailInput
        ? emailInput.value.trim()
        : '';

      const password = passwordInput
        ? passwordInput.value
        : '';

      if (!email || !password) {
        if (loginError) {
          loginError.textContent =
            'Email dan password wajib diisi.';

          loginError.classList.remove('hidden');
        }

        return;
      }

      if (loginButton) {
        loginButton.disabled = true;
        loginButton.textContent = 'Memproses...';
      }

      try {
        const newSession = await signInAdmin(
          email,
          password
        );

        toggleAdminView(newSession);

        loginForm.reset();

        await refreshAdminContentList();

      } catch (error) {
        console.error('Login error:', error);

        if (loginError) {
          loginError.textContent =
            'Login gagal: ' + error.message;

          loginError.classList.remove('hidden');
        }

      } finally {
        if (loginButton) {
          loginButton.disabled = false;
          loginButton.textContent =
            'Masuk ke Ruang Kendali';
        }
      }
    });
  }

  // LOGOUT BUTTON.
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      logoutBtn.disabled = true;

      try {
        await signOutAdmin();

        toggleAdminView(null);

      } catch (error) {
        alert('Gagal logout: ' + error.message);

      } finally {
        logoutBtn.disabled = false;
      }
    });
  }

  // ADD CONTENT FORM.
  if (addContentForm) {
    addContentForm.addEventListener('submit', async event => {
      event.preventDefault();

      if (formFeedback) {
        formFeedback.className = 'feedback-success hidden';
        formFeedback.textContent = '';
      }

      const titleInput =
        document.getElementById('content-title');

      const authorInput =
        document.getElementById('content-author');

      const categoryInput =
        document.getElementById('content-category');

      const imageUrlInput =
        document.getElementById('content-image-url');

      const summaryInput =
        document.getElementById('content-summary');

      const bodyInput =
        document.getElementById('content-body');

      const rawTitle = titleInput?.value.trim() || '';
      const rawAuthor = authorInput?.value.trim() || '';
      const formattedAuthor = rawAuthor
        ? /^(karya|oleh)\s*:/i.test(rawAuthor)
          ? rawAuthor
          : `Karya: ${rawAuthor}`
        : '';

      const combinedTitle =
        rawTitle && formattedAuthor
          ? `${rawTitle}\n${formattedAuthor}`
          : rawTitle;

      const newItem = {
        title: combinedTitle,
        category: categoryInput?.value.trim() || '',
        image_url: imageUrlInput?.value.trim() || '',
        summary: summaryInput?.value.trim() || '',
        content: bodyInput?.value.trim() || ''
      };

      if (
        !rawTitle ||
        !rawAuthor ||
        !newItem.category ||
        !newItem.summary ||
        !newItem.content
      ) {
        if (formFeedback) {
          formFeedback.className = 'feedback-error';
          formFeedback.textContent =
            'Mohon lengkapi seluruh data wajib.';
        }

        return;
      }

      const submitButton =
        addContentForm.querySelector('button[type="submit"]');

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Menyimpan...';
      }

      try {
        await createPortfolio(newItem);

        addContentForm.reset();

        if (formFeedback) {
          formFeedback.className = 'feedback-success';
          formFeedback.textContent =
            'Konten berhasil disimpan!';
        }

        await refreshAdminContentList();

      } catch (error) {
        console.error('Create content error:', error);

        if (formFeedback) {
          formFeedback.className = 'feedback-error';
          formFeedback.textContent =
            'Gagal menyimpan konten: ' + error.message;
        }

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = 'Simpan Konten';
        }
      }
    });
  }
}

// ============================================================================
// 10. INISIALISASI APLIKASI
// ============================================================================

// Efek Lumos Maxima Cursor Spotlight
function initLumosSpotlight() {
  const spotlight = document.getElementById('lumos-spotlight');
  if (!spotlight) return;

  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  document.addEventListener('pointermove', event => {
    spotlight.style.setProperty('--lumos-x', `${event.clientX}px`);
    spotlight.style.setProperty('--lumos-y', `${event.clientY}px`);
  });
}

// Efek Marauder's Map Footsteps mengikuti progress scroll
function initMaraudersFootsteps() {
  const container = document.getElementById('marauders-footsteps');
  if (!container) return;

  const steps = Array.from(container.querySelectorAll('.footstep-pair'));
  if (!steps.length) return;

  const updateSteps = () => {
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    const activeCount = Math.max(1, Math.ceil(progress * steps.length));

    steps.forEach((step, idx) => {
      step.classList.toggle('is-active', idx < activeCount);
    });
  };

  updateSteps();
  window.addEventListener('scroll', updateSteps, { passive: true });
}

// Efek Ink Reveal ("I Solemnly Swear") saat elemen masuk viewport
let inkObserver = null;

function observeInkRevealElements() {
  const targets = document.querySelectorAll('.ink-reveal:not(.is-revealed)');
  if (!targets.length) return;

  if (
    typeof IntersectionObserver === 'undefined' ||
    (window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  ) {
    targets.forEach(el => el.classList.add('is-revealed'));
    return;
  }

  if (!inkObserver) {
    inkObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            inkObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
  }

  targets.forEach(el => inkObserver.observe(el));
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    initLumosSpotlight();
    initMaraudersFootsteps();
    observeInkRevealElements();
    await initPublicPage();
    await initAdminPage();

  } catch (error) {
    console.error('Application initialization error:', error);
  }
});
