// app.js (module)
// Complete page JS: mobile panel toggle, resume download check, scrollspy, reveal, theme toggle,
// lazy-load three-scene, gallery + lightbox.

// Helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

document.documentElement.style.scrollBehavior = 'smooth';

// Elements
const menuBtn = $('#menuBtn');
const navList = $('#navList');
const mobilePanel = $('#mobilePanel');
const mpThumbs = mobilePanel ? mobilePanel.querySelectorAll('.mp-thumb') : [];
const navLinks = $$('.navlink');
const revealables = $$('.revealable');
const themeToggle = $('#themeToggle');
const threeToggle = $('#threeToggle');
const contactOpen = $('#contactOpen');
const contactModal = $('#contactModal');
const contactClose = $('#contactClose');
const downloadCv = $('#downloadCv');
const downloadCvBottom = $('#downloadCvBottom');

// ---------- MOBILE PANEL toggle (inline, pushes content) ----------
if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      menuBtn.setAttribute('aria-expanded', 'false');
      if (mobilePanel) {
        mobilePanel.setAttribute('aria-hidden', 'true');
        mobilePanel.classList.remove('show');
      }
      if (navList) { navList.setAttribute('aria-hidden', 'true'); navList.style.display = 'none'; }
    } else {
      menuBtn.setAttribute('aria-expanded', 'true');
      if (mobilePanel) {
        mobilePanel.setAttribute('aria-hidden', 'false');
        mobilePanel.classList.add('show');
        const first = mobilePanel.querySelector('.mp-link, .mp-btn, .mp-thumb');
        first?.focus();
      }
      if (navList) { navList.setAttribute('aria-hidden', 'true'); navList.style.display = 'none'; }
    }
  });

  // Close when clicking a mobile panel link (improves UX)
  document.addEventListener('click', (e) => {
    if (!mobilePanel) return;
    const target = e.target;
    if (mobilePanel.contains(target) && (target.matches('.mp-link') || target.matches('.mp-btn') || target.closest('.mp-link'))) {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobilePanel.setAttribute('aria-hidden', 'true');
      mobilePanel.classList.remove('show');
    }
  });

  // esc to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      menuBtn.setAttribute('aria-expanded', 'false');
      if (mobilePanel) { mobilePanel.setAttribute('aria-hidden', 'true'); mobilePanel.classList.remove('show'); }
      menuBtn.focus();
    }
  });
}

// Clicking mp-thumb opens lightbox at that index
mpThumbs.forEach(btn => {
  btn.addEventListener('click', (ev) => {
    const idx = Number(btn.dataset.index) || 0;
    if (mobilePanel) { mobilePanel.setAttribute('aria-hidden', 'true'); mobilePanel.classList.remove('show'); }
    menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (window.__openGalleryAt) window.__openGalleryAt(idx);
      else {
        const galleryMain = document.getElementById('galleryMain');
        galleryMain?.click?.();
      }
    }, 260);
  });
});

// ---------- RESUME DOWNLOAD: check then navigate ----------
async function checkAndDownload(href) {
  try {
    const resp = await fetch(href, { method: 'HEAD' });
    if (resp.ok) {
      // navigate to file to allow browser to download
      window.location.href = href;
    } else {
      alert('Resume file not found on server. Please upload "resume.pdf" to the site root.');
    }
  } catch (err) {
    // fetch may be blocked (file://), ask user to try anyway
    const proceed = confirm('Could not check the file automatically (local testing). Try to download anyway?');
    if (proceed) window.location.href = href;
  }
}

if (downloadCv) {
  downloadCv.addEventListener('click', (e) => {
    e.preventDefault();
    checkAndDownload(downloadCv.getAttribute('href') || 'resume.pdf');
  });
}
if (downloadCvBottom) {
  downloadCvBottom.addEventListener('click', (e) => {
    e.preventDefault();
    checkAndDownload(downloadCvBottom.getAttribute('href') || 'resume.pdf');
  });
}

// ---------- SCROLLSPY ----------
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
const spyIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const id = '#' + e.target.id;
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === id));
    }
  });
}, { threshold: 0.48 });
sections.forEach(s => s && spyIO.observe(s));

// ---------- REVEAL + SKILL BARS ----------
const revealIO = new IntersectionObserver((entries, obs) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      const fills = e.target.querySelectorAll('.skill-fill');
      fills.forEach((f, idx) => {
        const pct = f.style.getPropertyValue('--pct') || f.getAttribute('data-pct') || '80%';
        setTimeout(() => { f.style.width = pct; }, idx * 90);
      });
      obs.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
revealables.forEach(r => revealIO.observe(r));

// ---------- THEME toggle ----------
function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.style.setProperty('--bg-dark', '#f7fafc');
    document.documentElement.style.setProperty('--bg-dark-2', '#eef2ff');
    document.documentElement.style.color = '#0b1220';
    themeToggle.setAttribute('aria-pressed', 'true');
  } else {
    document.documentElement.style.removeProperty('--bg-dark');
    document.documentElement.style.removeProperty('--bg-dark-2');
    document.documentElement.style.color = '';
    themeToggle.setAttribute('aria-pressed', 'false');
  }
}
const savedTheme = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyTheme(savedTheme);
themeToggle?.addEventListener('click', () => {
  const current = localStorage.getItem('theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme(next);
});

// ---------- CONTACT modal ----------
function openModal() {
  contactModal.setAttribute('aria-hidden', 'false');
  contactClose?.focus();
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  contactModal.setAttribute('aria-hidden', 'true');
  contactOpen?.focus();
  document.body.style.overflow = '';
}
contactOpen?.addEventListener('click', openModal);
contactClose?.addEventListener('click', closeModal);
contactModal?.addEventListener('click', (e) => { if (e.target === contactModal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && contactModal.getAttribute('aria-hidden') === 'false') closeModal(); });

// ---------- LAZY-LOAD Three.js scene ----------
let threeInstance = null;
let threeLoaded = false;
let threeEnabled = false;

async function loadThreeOnce() {
  if (threeLoaded) return;
  threeLoaded = true;
  try {
    const mod = await import('./three-scene.js');
    threeInstance = mod.default({
      containerId: 'bg',
      particleCount: 600,
      pixelRatioCap: 1.5
    });
    threeEnabled = true;
    threeToggle.setAttribute('aria-pressed', 'true');
  } catch (err) {
    console.warn('ThreeJS failed to load', err);
  }
}
const interactionHandler = () => { loadThreeOnce(); window.removeEventListener('mousemove', interactionHandler); window.removeEventListener('touchstart', interactionHandler); window.removeEventListener('scroll', interactionHandler); };
window.addEventListener('mousemove', interactionHandler, { passive: true });
window.addEventListener('touchstart', interactionHandler, { passive: true });
window.addEventListener('scroll', interactionHandler, { passive: true });
if (window.innerWidth > 700) setTimeout(loadThreeOnce, 1200);
threeToggle?.addEventListener('click', () => {
  if (!threeLoaded) { loadThreeOnce(); return; }
  if (threeEnabled && threeInstance && threeInstance.destroy) {
    threeInstance.destroy(); threeInstance = null; threeEnabled = false; threeToggle.setAttribute('aria-pressed', 'false');
  } else { loadThreeOnce(); }
});

// ---------- GALLERY + LIGHTBOX ----------
(function galleryController() {
  const galleryMain = document.getElementById('galleryMain');
  const galleryCaption = document.getElementById('galleryCaption');
  const galleryThumbs = document.getElementById('galleryThumbs');
  const galleryPrev = document.getElementById('galleryPrev');
  const galleryNext = document.getElementById('galleryNext');

  const GALLERY = [
    {src: 'photos/photo1.jpg', caption: 'Mallikarjun — Headshot'},
    {src: 'photos/photo2.jpg', caption: 'At a conference'},
    {src: 'photos/photo3.jpg', caption: 'Workshop / speaking'},
  ];

  let currentIndex = 0;

  function showImage(i, {openLightbox = false} = {}) {
    if (i < 0) i = GALLERY.length - 1;
    if (i >= GALLERY.length) i = 0;
    currentIndex = i;
    const item = GALLERY[i];
    galleryMain.src = item.src;
    galleryMain.alt = item.caption || 'Photo';
    galleryCaption.textContent = item.caption || '';
    galleryThumbs.querySelectorAll('.gallery-thumb').forEach(btn => btn.classList.toggle('active', Number(btn.dataset.index) === i));
    if (openLightbox) openLightboxModal(i);
  }

  galleryThumbs?.querySelectorAll('.gallery-thumb').forEach(btn => {
    btn.addEventListener('click', (ev) => {
      const idx = Number(btn.dataset.index);
      showImage(idx);
    });
  });
  galleryPrev?.addEventListener('click', () => showImage(currentIndex - 1));
  galleryNext?.addEventListener('click', () => showImage(currentIndex + 1));

  if (galleryMain) showImage(0);

  // Lightbox creation
  let lightboxEl = null;
  function createLightbox() {
    if (lightboxEl) return lightboxEl;
    lightboxEl = document.createElement('div');
    lightboxEl.className = 'lightbox';
    lightboxEl.setAttribute('aria-hidden', 'true');
    lightboxEl.innerHTML = `
      <div class="lightbox-panel" role="document">
        <button class="lightbox-close" aria-label="Close">✕</button>
        <button class="lightbox-prev" aria-label="Previous">◀</button>
        <img class="lightbox-img" alt="">
        <button class="lightbox-next" aria-label="Next">▶</button>
      </div>`;
    document.body.appendChild(lightboxEl);

    const closeBtn = lightboxEl.querySelector('.lightbox-close');
    const prevBtn = lightboxEl.querySelector('.lightbox-prev');
    const nextBtn = lightboxEl.querySelector('.lightbox-next');

    closeBtn.addEventListener('click', closeLightboxModal);
    prevBtn.addEventListener('click', () => lightboxShow(currentIndex - 1));
    nextBtn.addEventListener('click', () => lightboxShow(currentIndex + 1));

    lightboxEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') lightboxShow(currentIndex - 1);
      if (e.key === 'ArrowRight') lightboxShow(currentIndex + 1);
      if (e.key === 'Escape') closeLightboxModal();
    });

    // touch swipe
    let startX = null;
    lightboxEl.addEventListener('touchstart', (ev) => { startX = ev.touches?.[0]?.clientX ?? null; }, {passive:true});
    lightboxEl.addEventListener('touchend', (ev) => {
      if (startX == null) return;
      const endX = ev.changedTouches?.[0]?.clientX ?? 0;
      const diff = endX - startX;
      if (diff > 40) lightboxShow(currentIndex - 1);
      else if (diff < -40) lightboxShow(currentIndex + 1);
      startX = null;
    }, {passive:true});

    return lightboxEl;
  }

  function openLightboxModal(idx = 0) {
    const lb = createLightbox();
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxShow(idx, {focus:true});
    lb.querySelector('.lightbox-close')?.focus();
  }
  function closeLightboxModal() {
    if (!lightboxEl) return;
    lightboxEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    $('#galleryMain')?.focus();
  }
  function lightboxShow(i, {focus = false} = {}) {
    if (!lightboxEl) return;
    if (i < 0) i = GALLERY.length - 1;
    if (i >= GALLERY.length) i = 0;
    currentIndex = i;
    const img = lightboxEl.querySelector('.lightbox-img');
    img.src = GALLERY[i].src;
    img.alt = GALLERY[i].caption || '';
    if (focus) lightboxEl.querySelector('.lightbox-close')?.focus();
  }

  // expose helper for mobile panel thumbs
  window.__openGalleryAt = (idx) => openLightboxModal(idx);

  galleryMain?.addEventListener('click', () => openLightboxModal(currentIndex));
})();
