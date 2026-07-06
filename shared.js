/* ============================================================
   TRIONI — Global JavaScript
   ============================================================ */

/* ── COPYRIGHT YEAR ──────────────────────────────────────── */
(function updateCopyrightYear() {
  const year = new Date().getFullYear();
  document.querySelectorAll('.footer-year').forEach(el => { el.textContent = year; });
})();


/* ── PAGE LOADER ─────────────────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 400);
  });
})();


/* ── STARS BACKGROUND ────────────────────────────────────── */
(function initStars() {
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, stars = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeStars() {
    stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2,
      o: Math.random() * 0.7 + 0.1,
      s: Math.random() * 0.3 + 0.1,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => {
      s.o += s.s * 0.01;
      if (s.o > 0.9 || s.o < 0.1) s.s *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${s.o})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  makeStars();
  draw();
  window.addEventListener('resize', () => { resize(); makeStars(); });
})();


/* ── CUSTOM CURSOR ───────────────────────────────────────── */
(function initCursor() {
  const cur  = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  if (!cur || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function animate() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    cur.style.left  = mx + 'px';
    cur.style.top   = my + 'px';
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animate);
  })();
})();


/* ── NAV: SCROLL SHRINK + PROGRESS BAR ──────────────────── */
(function initNav() {
  const nav  = document.getElementById('nav');
  const prog = document.getElementById('progress');

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total    = document.body.scrollHeight - window.innerHeight;

    if (nav)  nav.classList.toggle('scrolled', scrolled > 60);
    if (prog) prog.style.width = (scrolled / total * 100) + '%';
  });
})();


/* ── ACTIVE NAV LINK ─────────────────────────────────────── */
(function setActiveLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    const linkFile = href.split('/').pop().split('#')[0] || 'index.html';
    if (linkFile === path) a.classList.add('active');
  });
})();


/* ── SCROLL REVEAL ───────────────────────────────────────── */
(function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();


/* ── MOBILE MENU ─────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger = document.getElementById('nav-hamburger');
  const menu      = document.getElementById('mobile-menu');
  const overlay   = document.getElementById('mobile-overlay');
  const closeBtn  = document.getElementById('mobile-menu-close');
  if (!hamburger || !menu) return;

  function open() {
    menu.classList.add('open');
    overlay.classList.add('open');
    hamburger.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    menu.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => menu.classList.contains('open') ? close() : open());
  overlay.addEventListener('click', close);
  if (closeBtn) closeBtn.addEventListener('click', close);

  // Close on link click
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
})();
(function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item    = btn.parentElement;
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
})();
/* ============================================================
   TRIONI — trabajo.js  (portfolio filter)
   ============================================================ */

(function initPortfolioFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards   = document.querySelectorAll('.project-card');

  if (!buttons.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach(card => {
        const cat = card.dataset.category;
        const show = filter === 'all' || cat === filter || cat === 'all';
        card.classList.toggle('hidden', !show);
      });
    });
  });
})();
/* ============================================================
   TRIONI — contacto.js  (form submission)
   ============================================================ */

(function initContactForm() {
  const btn = document.getElementById('submit-btn');
  if (!btn) return;

  btn.addEventListener('click', function () {
    const nombre   = document.getElementById('nombre').value.trim();
    const empresa  = document.getElementById('empresa').value.trim();
    const email    = document.getElementById('email').value.trim();
    const tel      = document.getElementById('tel').value.trim();
    const tipo     = document.getElementById('tipo').value.trim();
    const mensaje  = document.getElementById('mensaje').value.trim();

    if (!nombre || !email || !mensaje) {
      alert('Por favor completá nombre, email y mensaje.');
      return;
    }

    const lineas = [
      '👋 *Nueva consulta desde trioni.net*',
      '',
      `*Nombre:* ${nombre}`,
      empresa  ? `*Empresa:* ${empresa}`           : null,
      `*Email:* ${email}`,
      tel      ? `*Teléfono:* ${tel}`              : null,
      tipo     ? `*Tipo de proyecto:* ${tipo}`     : null,
      '',
      `*Mensaje:*\n${mensaje}`,
    ];

    const texto = lineas.filter(l => l !== null).join('\n');
    const url   = 'https://wa.me/5493525509152?text=' + encodeURIComponent(texto);

    document.getElementById('contact-form').style.display = 'none';
    document.getElementById('success-msg').style.display  = 'block';

    window.open(url, '_blank');
    window.location.href = 'gracias-contacto.html';
  });
})();
