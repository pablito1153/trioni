/* ============================================================
   TRIONI — Global JavaScript
   ============================================================ */

/* ── PREFERENCIAS DEL USUARIO ────────────────────────────────
   Un único punto de verdad para "¿reduzco movimiento?" y
   "¿estoy en pantalla chica?". Los efectos decorativos consultan
   esto antes de arrancar en vez de correr siempre.            */
const TRIONI = (function () {
  const mqMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqChica      = window.matchMedia('(max-width: 768px)');
  return {
    sinMovimiento: () => mqMovimiento.matches,
    pantallaChica: () => mqChica.matches,
    onCambio(fn) {
      const wrap = () => fn();
      mqMovimiento.addEventListener('change', wrap);
      mqChica.addEventListener('change', wrap);
    }
  };
})();


/* ── COPYRIGHT YEAR ──────────────────────────────────────── */
(function updateCopyrightYear() {
  const year = new Date().getFullYear();
  document.querySelectorAll('.footer-year').forEach(el => { el.textContent = year; });
})();


/* ── PAGE LOADER ─────────────────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  const ocultar = () => loader.classList.add('hidden');
  window.addEventListener('load', () => {
    if (TRIONI.sinMovimiento()) ocultar();
    else setTimeout(ocultar, 400);
  });
  // Red de seguridad: si `load` nunca llega, el loader no puede quedar tapando la página
  setTimeout(ocultar, 4000);
})();


/* ── CAMPO DE ESTRELLAS REACTIVO ─────────────────────────────
   El efecto de cursor vive acá, en el fondo, y no en una forma
   flotante encima: las estrellas cerca del puntero se encienden y
   se apartan, y vuelven a su lugar al alejarse. Así el cursor del
   sistema queda visible, que es lo correcto para accesibilidad.

   No corre con movimiento reducido, ni en pantallas chicas
   (batería y además no hay puntero), ni con la pestaña oculta.  */
(function initStars() {
  const canvas = document.getElementById('stars');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  const CANTIDAD = 260;  // más densidad: si no, dentro del radio caen 12 estrellas y no se lee
  const RADIO    = 200;   // alcance de la influencia del puntero, en px
  const EMPUJE   = 26;    // desplazamiento máximo de una estrella, en px
  const RADIO2   = RADIO * RADIO;
  const SEGUIR   = 0.12;  // suavizado del retorno a la posición base

  let W, H, stars = [], rafId = null;
  let px = -9999, py = -9999;   // puntero fuera de alcance hasta que se mueva

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width  = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeStars() {
    stars = Array.from({ length: CANTIDAD }, () => {
      const bx = Math.random() * W, by = Math.random() * H;
      return {
        bx, by,                                   // posición de reposo
        x: bx, y: by,                             // posición actual
        r: Math.random() * 1.2 + 0.2,
        o: Math.random() * 0.7 + 0.1,             // titileo base
        s: Math.random() * 0.3 + 0.1,
        b: 0,                                     // cercanía al puntero, 0..1
      };
    });
  }

  function pintar(animando) {
    ctx.clearRect(0, 0, W, H);

    for (const s of stars) {
      if (animando) {
        s.o += s.s * 0.01;
        if (s.o > 0.9 || s.o < 0.1) s.s *= -1;

        // Cuánto la afecta el puntero, y hacia dónde la empuja
        const dx = s.bx - px, dy = s.by - py;
        const d2 = dx * dx + dy * dy;
        let destinoX = s.bx, destinoY = s.by, cerca = 0;

        if (d2 < RADIO2) {
          const d = Math.sqrt(d2) || 0.001;
          const f = 1 - d / RADIO;
          cerca = f * f;                          // cae suave hacia el borde
          destinoX = s.bx + (dx / d) * EMPUJE * cerca;
          destinoY = s.by + (dy / d) * EMPUJE * cerca;
        }

        s.x += (destinoX - s.x) * SEGUIR;
        s.y += (destinoY - s.y) * SEGUIR;
        s.b += (cerca - s.b) * SEGUIR;
      }

      const alpha = Math.min(s.o + s.b * 0.9, 1);
      const radio = s.r * (1 + s.b * 1.9);

      // Halo sólo en las que están realmente cerca: evita 180 gradientes por frame
      if (s.b > 0.1) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, radio * 4.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,212,255,${s.b * 0.2})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(s.x, s.y, radio, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${alpha})`;
      ctx.fill();
    }
  }

  function loop() {
    pintar(true);
    rafId = requestAnimationFrame(loop);
  }

  function parar() {
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function alejarPuntero() { px = -9999; py = -9999; }

  function arrancar() {
    parar();
    if (TRIONI.pantallaChica()) { ctx.clearRect(0, 0, W, H); return; }
    if (TRIONI.sinMovimiento()) { alejarPuntero(); pintar(false); return; }  // campo fijo
    loop();
  }

  resize();
  makeStars();
  arrancar();

  // El puntero sólo se registra: el bucle ya existente lo consume por frame
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY;
  }, { passive: true });
  document.addEventListener('pointerleave', alejarPuntero);
  window.addEventListener('blur', alejarPuntero);

  window.addEventListener('resize', () => { resize(); makeStars(); arrancar(); });
  document.addEventListener('visibilitychange', () => { document.hidden ? parar() : arrancar(); });
  TRIONI.onCambio(arrancar);
})();


/* ── ESTELA DEL PUNTERO ──────────────────────────────────────
   Chispas que se emiten al mover el mouse y se apagan solas.
   Vive en una capa por encima del contenido, así no la tapan las
   secciones de fondo opaco (que era lo que cortaba el efecto de
   las estrellas). El cursor del sistema sigue visible.

   Emite por distancia recorrida, no por tiempo: quieto no dibuja
   nada, y el bucle se apaga del todo cuando no quedan chispas.  */
(function initTrail() {
  const canvas = document.getElementById('trail');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const punteroFino = window.matchMedia('(pointer: fine)');

  const VIDA = 550;   // ms que dura una chispa
  const CADA = 12;    // px recorridos entre chispa y chispa
  const TECHO = 140;  // máximo de chispas vivas a la vez

  let W = 0, H = 0, dpr = 1;
  let chispas = [], rafId = null;
  let ux = null, uy = null, recorrido = 0;

  const activo = () =>
    punteroFino.matches && !TRIONI.pantallaChica() && !TRIONI.sinMovimiento();

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width  = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function emitir(x, y) {
    if (chispas.length >= TECHO) return;
    const ang = Math.random() * Math.PI * 2;
    const vel = Math.random() * 0.22 + 0.04;
    chispas.push({
      x: x + (Math.random() - 0.5) * 7,
      y: y + (Math.random() - 0.5) * 7,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel - 0.06,   // deriva apenas hacia arriba
      r: Math.random() * 1.5 + 0.7,
      nace: performance.now(),
    });
  }

  function loop() {
    const ahora = performance.now();
    ctx.clearRect(0, 0, W, H);

    let vivas = 0;
    for (const c of chispas) {
      const k = 1 - (ahora - c.nace) / VIDA;
      if (k <= 0) continue;
      chispas[vivas++] = c;

      c.x += c.vx; c.y += c.vy;
      const e = k * k;                       // se apaga rápido sobre el final
      const radio = c.r * (0.35 + e * 0.65);

      ctx.beginPath();                        // halo
      ctx.arc(c.x, c.y, radio * 3.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${e * 0.13})`;
      ctx.fill();

      ctx.beginPath();                        // núcleo
      ctx.arc(c.x, c.y, radio, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(160,240,255,${e * 0.92})`;
      ctx.fill();
    }
    chispas.length = vivas;

    if (vivas) rafId = requestAnimationFrame(loop);
    else { rafId = null; ctx.clearRect(0, 0, W, H); }
  }

  function mover(e) {
    if (!activo()) return;
    const x = e.clientX, y = e.clientY;

    if (ux !== null) {
      recorrido += Math.hypot(x - ux, y - uy);
      // Se acota por si el puntero salta (cambio de ventana, escritorio virtual)
      let brotes = Math.min(Math.floor(recorrido / CADA), 4);
      recorrido -= brotes * CADA;
      while (brotes-- > 0) emitir(x, y);
    }
    ux = x; uy = y;

    if (rafId === null && chispas.length) rafId = requestAnimationFrame(loop);
  }

  function apagar() {
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    chispas.length = 0;
    ux = uy = null; recorrido = 0;
    ctx.clearRect(0, 0, W, H);
  }

  resize();
  window.addEventListener('pointermove', mover, { passive: true });
  window.addEventListener('resize', () => { resize(); apagar(); });
  document.addEventListener('pointerleave', apagar);
  window.addEventListener('blur', apagar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) apagar(); });
  TRIONI.onCambio(() => { if (!activo()) apagar(); });
})();


/* ── NAV: SCROLL SHRINK + PROGRESS BAR ──────────────────────
   El alto total se cachea: leerlo en cada evento de scroll
   forzaba un recálculo de layout sincrónico por evento.       */
(function initNav() {
  const nav  = document.getElementById('nav');
  const prog = document.getElementById('progress');
  if (!nav && !prog) return;

  let total = 1, pendiente = false;

  function medir() {
    total = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  }

  function pintar() {
    pendiente = false;
    const scrolled = window.scrollY;
    if (nav)  nav.classList.toggle('scrolled', scrolled > 60);
    if (prog) prog.style.transform = 'scaleX(' + Math.min(scrolled / total, 1) + ')';
  }

  function alScrollear() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(pintar);
  }

  medir();
  pintar();
  window.addEventListener('scroll', alScrollear, { passive: true });
  window.addEventListener('resize', () => { medir(); alScrollear(); });
  window.addEventListener('load', () => { medir(); alScrollear(); });
})();


/* ── ACTIVE NAV LINK ─────────────────────────────────────── */
(function setActiveLink() {
  // En producción `cleanUrls` sirve las páginas sin extensión (/software),
  // así que normalizamos ambos lados quitando el .html antes de comparar.
  const normalize = s => (s.split('#')[0].split('?')[0].replace(/\.html$/, '') || 'index');
  const path = normalize(window.location.pathname.split('/').pop());

  document.querySelectorAll('.nav-links a, .mobile-nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (!href) return;
    if (normalize(href.split('/').pop()) === path) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();


/* ── SCROLL REVEAL ───────────────────────────────────────────
   El contenido es visible por defecto (ver .reveal en el CSS):
   esto sólo agrega la entrada. Con movimiento reducido se marca
   todo visible de una y no se observa nada.                   */
(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (TRIONI.sinMovimiento() || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }

  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); o.unobserve(e.target); }
    });
  }, { threshold: 0.1 });

  items.forEach(el => obs.observe(el));
})();


/* ── MOBILE MENU ─────────────────────────────────────────────
   Cerrado, el panel queda `inert`: fuera del orden de tabulación
   y del árbol de accesibilidad. Sin eso, un usuario de teclado
   tabulaba por 7 enlaces invisibles en cada página.           */
(function initMobileMenu() {
  const hamburger = document.getElementById('nav-hamburger');
  const menu      = document.getElementById('mobile-menu');
  const overlay   = document.getElementById('mobile-overlay');
  const closeBtn  = document.getElementById('mobile-menu-close');
  if (!hamburger || !menu) return;

  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-controls', 'mobile-menu');

  function bloquear(si) {
    // `inert` es lo que saca el panel del foco; el fallback cubre navegadores viejos
    if ('inert' in HTMLElement.prototype) menu.inert = si;
    else menu.querySelectorAll('a, button').forEach(el => el.tabIndex = si ? -1 : 0);
    menu.setAttribute('aria-hidden', si ? 'true' : 'false');
  }

  function open() {
    menu.classList.add('open');
    if (overlay) overlay.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    bloquear(false);
    (closeBtn || menu.querySelector('a')).focus();
  }

  function close(devolverFoco) {
    menu.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    bloquear(true);
    if (devolverFoco) hamburger.focus();
  }

  bloquear(true);

  hamburger.addEventListener('click', () => menu.classList.contains('open') ? close(true) : open());
  if (overlay)  overlay.addEventListener('click', () => close(true));
  if (closeBtn) closeBtn.addEventListener('click', () => close(true));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => close(false)));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) close(true);
  });
})();


/* ── GALERÍA MODAL (carrusel de mockups) ─────────────────────
   Uso: un disparador con data-gallery="<id>" (y opcionalmente
   data-gallery-index="<n>") más un <template id="gallery-<id>">
   que contenga <figure><img><figcaption> por cada imagen.       */
(function initGallery() {
  const triggers = document.querySelectorAll('[data-gallery]');
  if (!triggers.length || !window.HTMLDialogElement) return;

  let dialog, imgEl, capEl, dotsEl, counterEl;
  let slides = [], current = 0, lastFocused = null;

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'gallery-modal';
    dialog.setAttribute('aria-label', 'Galería de imágenes del proyecto');
    const chevron = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    dialog.innerHTML =
      '<button class="gallery-close" aria-label="Cerrar galería">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<button class="gallery-nav gallery-prev" aria-label="Imagen anterior">' + chevron('M15 5 8 12l7 7') + '</button>' +
      '<figure class="gallery-stage"><img class="gallery-img" alt=""><figcaption class="gallery-caption"></figcaption></figure>' +
      '<button class="gallery-nav gallery-next" aria-label="Imagen siguiente">' + chevron('M9 5l7 7-7 7') + '</button>' +
      '<div class="gallery-footer"><div class="gallery-dots"></div><span class="gallery-counter" aria-live="polite"></span></div>';
    document.body.appendChild(dialog);

    imgEl     = dialog.querySelector('.gallery-img');
    capEl     = dialog.querySelector('.gallery-caption');
    dotsEl    = dialog.querySelector('.gallery-dots');
    counterEl = dialog.querySelector('.gallery-counter');

    dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.gallery-prev').addEventListener('click', () => go(current - 1));
    dialog.querySelector('.gallery-next').addEventListener('click', () => go(current + 1));

    // Clic fuera de la imagen cierra
    dialog.addEventListener('click', e => {
      if (e.target === dialog || e.target.classList.contains('gallery-stage')) dialog.close();
    });

    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    });

    dialog.addEventListener('close', () => {
      document.body.classList.remove('gallery-open');
      if (lastFocused) lastFocused.focus();
    });
  }

  function go(i) {
    if (slides.length < 2) i = 0;
    current = (i + slides.length) % slides.length;
    const s = slides[current];

    imgEl.classList.remove('is-in');
    imgEl.src = s.src;
    imgEl.alt = s.alt;
    if (!TRIONI.sinMovimiento()) {
      void imgEl.offsetWidth;          // reinicia la animación de entrada
      imgEl.classList.add('is-in');
    }

    capEl.textContent = s.caption;
    capEl.hidden = !s.caption;
    counterEl.textContent = slides.length > 1 ? (current + 1) + ' / ' + slides.length : '';

    dotsEl.querySelectorAll('button').forEach((d, n) => {
      d.classList.toggle('active', n === current);
      d.setAttribute('aria-current', n === current ? 'true' : 'false');
    });
  }

  function open(id, startIndex, source) {
    const tpl = document.getElementById('gallery-' + id);
    if (!tpl) return;

    slides = [...tpl.content.querySelectorAll('figure')].map(fig => {
      const img = fig.querySelector('img');
      const cap = fig.querySelector('figcaption');
      return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '', caption: cap ? cap.textContent.trim() : '' };
    });
    if (!slides.length) return;

    if (!dialog) build();

    dotsEl.innerHTML = '';
    if (slides.length > 1) {
      slides.forEach((s, n) => {
        const dot = document.createElement('button');
        dot.className = 'gallery-dot';
        dot.setAttribute('aria-label', 'Ver imagen ' + (n + 1));
        dot.addEventListener('click', () => go(n));
        dotsEl.appendChild(dot);
      });
    }
    dialog.classList.toggle('single', slides.length < 2);

    lastFocused = source || null;
    document.body.classList.add('gallery-open');
    go(startIndex);
    dialog.showModal();
  }

  triggers.forEach(t => {
    t.addEventListener('click', e => {
      e.preventDefault();
      open(t.dataset.gallery, parseInt(t.dataset.galleryIndex, 10) || 0, t);
    });
  });
})();


/* ── FAQ ─────────────────────────────────────────────────────
   La respuesta cerrada queda `inert`: antes seguía expuesta al
   lector de pantalla, que leía las 8 respuestas seguidas.
   Ojo: `inert` va en el div interno, no en .faq-a. Puesto sobre
   el elemento que transiciona, Chrome congela la transición de
   max-height y el acordeón no se abre.                        */
(function initFAQ() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;
  const soportaInert = 'inert' in HTMLElement.prototype;
  const cuerpo = a => a.firstElementChild || a;

  items.forEach((item, i) => {
    const btn = item.querySelector('.faq-q');
    const ans = item.querySelector('.faq-a');
    if (!btn || !ans) return;

    const id = 'faq-a-' + i;
    ans.id = id;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', id);
    if (soportaInert) cuerpo(ans).inert = true;

    btn.addEventListener('click', () => {
      const abrir = !item.classList.contains('open');

      items.forEach(otro => {
        otro.classList.remove('open');
        const b = otro.querySelector('.faq-q'), a = otro.querySelector('.faq-a');
        if (b) b.setAttribute('aria-expanded', 'false');
        if (a && soportaInert) cuerpo(a).inert = true;
      });

      if (abrir) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        if (soportaInert) cuerpo(ans).inert = false;
      }
    });
  });
})();


/* ============================================================
   TRIONI — portfolio filter
   ============================================================ */
(function initPortfolioFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards   = [...document.querySelectorAll('.pj')];
  if (!buttons.length) return;
  const estado = document.getElementById('filtro-estado');

  // Cada filtro muestra cuántos proyectos tiene. La ficha de CTA
  // (data-category="all") aparece siempre pero no cuenta.
  const cuantos = f => cards.filter(c => c.dataset.category !== 'all' && (f === 'all' || c.dataset.category === f)).length;

  buttons.forEach(btn => {
    const n = cuantos(btn.dataset.filter);
    btn.insertAdjacentHTML('beforeend', `<span class="cnt" aria-hidden="true">${n}</span>`);
    btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');

    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      cards.forEach(card => {
        const cat  = card.dataset.category;
        const show = filter === 'all' || cat === filter || cat === 'all';
        card.classList.toggle('hidden', !show);
      });
      if (estado) estado.textContent = n === 1 ? 'Se muestra 1 proyecto' : `Se muestran ${n} proyectos`;
    });
  });
})();


/* ============================================================
   TRIONI — formulario de contacto
   ============================================================ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form || form.tagName !== 'FORM') return;

  const campos = {
    nombre:  { el: form.nombre,  msg: 'Necesitamos tu nombre para saber cómo dirigirnos a vos.' },
    tel:     { el: form.tel,     msg: 'Necesitamos un número de WhatsApp válido para responderte.' },
    email:   { el: form.email,   msg: 'Ese email no parece válido. Podés dejarlo vacío.', opcional: true },
  };

  function errorDe(nombre) { return document.getElementById('error-' + nombre); }

  function validarCampo(nombre) {
    const { el, msg, opcional } = campos[nombre];
    const box = errorDe(nombre);
    const vacio = el.value.trim() === '';
    let ok = opcional && vacio ? true : !vacio && el.checkValidity();
    // WhatsApp: al menos 8 dígitos
    if (nombre === 'tel' && ok) ok = el.value.replace(/\D/g, '').length >= 8;

    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (box) { box.textContent = ok ? '' : msg; box.hidden = ok; }
    return ok;
  }

  Object.keys(campos).forEach(nombre => {
    const el = campos[nombre].el;
    if (!el) return;
    // Sólo validamos al salir del campo, no mientras escribe
    el.addEventListener('blur', () => validarCampo(nombre));
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validarCampo(nombre);
    });
  });

  const v = n => (form[n] && form[n].value.trim()) || '';
  const status = document.getElementById('form-status');
  const enviar = document.getElementById('submit-btn');
  const waBtn  = document.getElementById('wa-btn');

  // Valida todo; si hay errores enfoca el primero y devuelve false
  function validarTodo() {
    const fallos = Object.keys(campos).filter(n => !validarCampo(n));
    if (!fallos.length) return true;
    const primero = campos[fallos[0]].el;
    primero.focus();
    primero.scrollIntoView({ block: 'center', behavior: TRIONI.sinMovimiento() ? 'auto' : 'smooth' });
    return false;
  }

  function mostrarEstado(msg) {
    if (!status) return;
    status.textContent = msg;
    status.hidden = !msg;
  }

  // Opción 1: enviar por mail (Resend, vía /api/contact)
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validarTodo()) return;

    mostrarEstado('');
    const textoOriginal = enviar.textContent;
    enviar.disabled = true;
    enviar.textContent = 'Enviando...';

    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: v('nombre'), empresa: v('empresa'), email: v('email'),
          tel: v('tel'), tipo: v('tipo'), mensaje: v('mensaje'), web: v('web'),
        }),
      });
      if (!r.ok) throw new Error('http ' + r.status);
      window.location.href = 'gracias-contacto';
    } catch (err) {
      enviar.disabled = false;
      enviar.textContent = textoOriginal;
      mostrarEstado('No pudimos enviar tu consulta. Probá de nuevo o escribinos por WhatsApp.');
    }
  });

  // Opción 2: abrir WhatsApp con el mensaje armado
  if (waBtn) waBtn.addEventListener('click', () => {
    if (!validarTodo()) return;

    const lineas = [
      '👋 *Nueva consulta desde trioni.net*',
      '',
      `*Nombre:* ${v('nombre')}`,
      v('empresa') ? `*Empresa:* ${v('empresa')}` : null,
      `*WhatsApp:* ${v('tel')}`,
      v('email') ? `*Email:* ${v('email')}`              : null,
      v('tipo') ? `*Tipo de proyecto:* ${v('tipo')}`     : null,
      v('mensaje') ? `\n*Mensaje:*\n${v('mensaje')}`     : null,
    ];
    const texto = lineas.filter(l => l !== null).join('\n');
    window.open('https://wa.me/5493525509152?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });
})();


/* ── WHATSAPP CON MENSAJE ────────────────────────────────────
   <a data-wa="texto"> se convierte en un link a WhatsApp con ese
   mensaje ya escrito. El href del HTML queda como respaldo.     */
const TRIONI_WA = '5493525509152';
const waLink = texto => `https://wa.me/${TRIONI_WA}?text=${encodeURIComponent(texto)}`;
document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = waLink(a.dataset.wa);
  a.target = '_blank';
  a.rel = 'noopener';
});


/* ── BARRA DE CONTACTO EN CELULAR ────────────────────────────
   Formulario y WhatsApp siempre a un toque. Se agrega desde acá
   para no repetir el mismo bloque en cada página; sólo en las que
   tienen el nav del sitio (no en la página de links).          */
(function initBarraMovil() {
  if (!document.getElementById('nav')) return;
  const bar = document.createElement('div');
  bar.className = 'mbar';
  const enContacto = /contacto(\.html)?$/.test(location.pathname);
  bar.innerHTML =
    (enContacto
      ? '<a href="#contact-form" class="btn-ghost btn-sm">Formulario</a>'
      : '<a href="contacto.html" class="btn-ghost btn-sm">Formulario</a>') +
    `<a href="${waLink('Hola Trioni, vengo de la web.')}" target="_blank" rel="noopener" class="btn-whatsapp btn-sm">WhatsApp</a>`;
  document.body.appendChild(bar);
  document.body.classList.add('has-mbar');
})();


/* ── ENTRADA EN GRUPO ────────────────────────────────────────
   Grillas con [data-stagger]: cada hijo entra con 60ms de diferencia,
   una sola vez. Al terminar se le saca la clase para que vuelva el
   hover rápido de la tarjeta. Con movimiento reducido no se oculta
   nada, y sin JS tampoco (la clase la pone este código).        */
(function initStagger() {
  const grupos = document.querySelectorAll('[data-stagger]');
  if (!grupos.length || TRIONI.sinMovimiento() || !('IntersectionObserver' in window)) return;

  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('visible');
      o.unobserve(el);
      el.addEventListener('transitionend', function fin(ev) {
        if (ev.target !== el || ev.propertyName !== 'opacity') return;
        el.classList.remove('reveal-item', 'visible');
        el.style.removeProperty('--d');
        el.removeEventListener('transitionend', fin);
      });
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });

  grupos.forEach(g => [...g.children].forEach((el, i) => {
    el.classList.add('reveal-item');
    el.style.setProperty('--d', (i * 60) + 'ms');
    obs.observe(el);
  }));
})();


/* ── ARMADOR DE PEDIDO (home) ────────────────────────────────
   El visitante elige rubro, servicios y plazo; el ticket se arma
   en vivo y el pedido sale por WhatsApp o pasa al formulario.
   Si sólo pidió sitio web se muestra el precio publicado; con
   cualquier otro servicio, presupuesto personalizado.          */
(function initArmador() {
  const root = document.getElementById('armador');
  if (!root) return;

  const lines   = root.querySelector('#arm-lines');
  const precioW = root.querySelector('#price-web');
  const precioC = root.querySelector('#price-custom');
  const sendWa  = root.querySelector('#arm-wa');
  const sendFrm = root.querySelector('#arm-form');
  const tick = '<svg class="tick" viewBox="0 0 24 24" aria-label="incluido"><path d="M20 6 9 17l-5-5"/></svg>';

  const state = { rubro: null, items: [], cuando: null };
  let pedidoLleno = false;

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mostrar = (el, on) => {
    if (on) { el.removeAttribute('data-off'); el.removeAttribute('aria-hidden'); }
    else    { el.setAttribute('data-off', ''); el.setAttribute('aria-hidden', 'true'); }
  };

  root.querySelectorAll('.arm-opts').forEach(g => {
    const key = g.dataset.group, single = g.hasAttribute('data-single');
    g.addEventListener('click', e => {
      const b = e.target.closest('.arm-opt');
      if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      const val = b.textContent.trim();
      if (single) {
        g.querySelectorAll('.arm-opt').forEach(o => o.setAttribute('aria-pressed', 'false'));
        state[key] = on ? val : null;
      } else {
        state.items = on ? [...state.items, val] : state.items.filter(x => x !== val);
      }
      b.setAttribute('aria-pressed', String(on));
      render();
    });
  });

  sendWa.addEventListener('animationend', () => sendWa.classList.remove('nudge'));

  function render() {
    const rows = [];
    if (state.rubro) rows.push(['Rubro', esc(state.rubro)]);
    state.items.forEach(i => rows.push([esc(i), tick]));
    if (state.cuando) rows.push(['Cuándo', esc(state.cuando)]);
    lines.innerHTML = rows.length
      ? rows.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')
      : '<li class="empty">Tocá opciones a la izquierda</li>';

    // Sólo sitio web (o nada elegido todavía): precio publicado. Otro servicio: a medida.
    const aMedida = state.items.some(i => i !== 'Sitio web');
    mostrar(precioW, !aMedida);
    mostrar(precioC, aMedida);

    // Golpe del botón sólo en el paso de "vacío" a "con algo"
    const lleno = rows.length > 0;
    if (lleno && !pedidoLleno) { sendWa.classList.remove('nudge'); void sendWa.offsetWidth; sendWa.classList.add('nudge'); }
    pedidoLleno = lleno;

    const msg = [
      aMedida ? 'Hola Trioni, armé mi pedido en la web y quiero un presupuesto:' : 'Hola Trioni, armé mi pedido en la web:',
      state.rubro && `Rubro: ${state.rubro}`,
      state.items.length && `Necesito: ${state.items.join(', ')}`,
      state.cuando && `Para: ${state.cuando}`,
    ].filter(Boolean).join('\n');
    sendWa.href = waLink(msg);
    sendFrm.href = 'contacto.html?' + new URLSearchParams({ mensaje: msg });
  }
  render();
})();


/* ── FORMULARIO PRECARGADO ───────────────────────────────────
   Si se llega desde el armador ("Mandar por formulario"), el
   pedido aparece escrito en el campo del proyecto.             */
(function prellenarContacto() {
  const campo = document.getElementById('mensaje');
  if (!campo || !document.getElementById('contact-form')) return;
  const params = new URLSearchParams(location.search);
  const msg = params.get('mensaje');
  if (msg && !campo.value) {
    const sinSaludo = msg.replace(/^Hola Trioni, /, '');
    campo.value = sinSaludo.charAt(0).toUpperCase() + sinSaludo.slice(1);
  }
  // ?tipo=... deja marcado el chip de "¿Qué necesitás?"
  const tipo = params.get('tipo');
  if (tipo) {
    const radio = [...document.querySelectorAll('input[name="tipo"]')].find(r => r.value === tipo);
    if (radio) radio.checked = true;
  }
})();


/* ── AUTODIAGNÓSTICO (software) ──────────────────────────────
   El visitante marca las situaciones que reconoce. El contador,
   la barra y el mensaje acompañan, y el pedido de diagnóstico
   sale escrito con lo que marcó, por WhatsApp o por formulario. */
(function initAutodiagnostico() {
  const root = document.getElementById('autodiagnostico');
  if (!root) return;

  const opciones = [...root.querySelectorAll('.dolor')];
  const numero   = root.querySelector('#dolor-n');
  const texto    = root.querySelector('#dolor-msg');
  const barra    = [...root.querySelectorAll('.dolor-bar i')];
  const sendWa   = root.querySelector('#dolor-wa');
  const sendFrm  = root.querySelector('#dolor-form');

  const mensajes = [
    'Tocá las que te pasan y armamos el pedido de diagnóstico.',
    'Ya hay algo para ordenar. Muchas veces alcanza con un sistema chico.',
    'Esto ya te cuesta tiempo todos los días. Un sistema a medida lo resuelve.',
    'Tu negocio ya pide un sistema. Hablemos esta semana.',
  ];

  function render() {
    const marcadas = opciones.filter(o => o.getAttribute('aria-pressed') === 'true');
    const n = marcadas.length;
    numero.textContent = n;
    barra.forEach((b, i) => b.classList.toggle('on', i < n));
    texto.textContent = mensajes[n === 0 ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : 3];

    const pedido = n
      ? 'Hola Trioni, quiero un diagnóstico gratuito. En mi negocio pasa esto:\n' + marcadas.map(o => '- ' + o.dataset.corto).join('\n')
      : 'Hola Trioni, quiero un diagnóstico gratuito para mi negocio.';
    sendWa.href = waLink(pedido);
    sendFrm.href = 'contacto.html?' + new URLSearchParams({ mensaje: pedido, tipo: 'Sistema de gestión' });
  }

  opciones.forEach(o => o.addEventListener('click', () => {
    o.setAttribute('aria-pressed', String(o.getAttribute('aria-pressed') !== 'true'));
    render();
  }));
  render();
})();
