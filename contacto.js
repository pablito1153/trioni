/* ============================================================
   TRIONI — contacto.js  (form submission)
   ============================================================ */

(function initContactForm() {
  const btn = document.getElementById('submit-btn');
  if (!btn) return;

  btn.addEventListener('click', function () {
    const nombre  = document.getElementById('nombre').value.trim();
    const email   = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();

    if (!nombre || !email || !mensaje) {
      alert('Por favor completá nombre, email y mensaje.');
      return;
    }

    document.getElementById('contact-form').style.display = 'none';
    document.getElementById('success-msg').style.display  = 'block';
  });
})();
