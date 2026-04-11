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
