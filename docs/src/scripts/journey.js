// The challenge page: a click on a challenge opens its card below its rank, and the hash opens one from a link.

function open(id, scroll) {
  const card = document.querySelector(`[data-card="${CSS.escape(id)}"]`);
  if (!card) return false;
  const rank = card.closest('.rank');
  for (const other of rank.querySelectorAll('.card')) other.hidden = other !== card;
  for (const slot of rank.querySelectorAll('[data-challenge]')) slot.classList.toggle('open', slot.dataset.challenge === id);
  card.hidden = false;
  history.replaceState(null, '', `#${id}`);
  if (scroll) {
    const row = rank.querySelector('.rank-row');
    row.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  return true;
}

function close(card) {
  card.hidden = true;
  card.closest('.rank').querySelectorAll('[data-challenge]').forEach((s) => s.classList.remove('open'));
  history.replaceState(null, '', location.pathname);
}

document.addEventListener('click', (e) => {
  const slot = e.target.closest('[data-challenge]');
  if (slot) {
    const card = document.querySelector(`[data-card="${CSS.escape(slot.dataset.challenge)}"]`);
    if (card && !card.hidden) close(card);
    else open(slot.dataset.challenge, false);
    return;
  }
  const closer = e.target.closest('.card-close');
  if (closer) close(closer.closest('.card'));
  const link = e.target.closest('a[href^="#"]');
  if (link && open(link.getAttribute('href').slice(1), true)) e.preventDefault();
});

document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-challenge]')) {
    e.preventDefault();
    e.target.click();
  }
});

function fromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) open(id, true);
}
window.addEventListener('hashchange', fromHash);
fromHash();
