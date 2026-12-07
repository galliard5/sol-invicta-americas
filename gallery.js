const pageRegions = [...document.querySelectorAll('.world-region')];
const offlineNav = [...document.querySelectorAll('.region-nav a')];
const dialog = document.querySelector('#leader-viewer');
const viewer = document.querySelector('#viewer-card');
const position = document.querySelector('#viewer-position');
const previous = document.querySelector('#previous-leader');
const next = document.querySelector('#next-leader');

let activeCards = [];
let activeIndex = 0;
let opener;

function followHash() {
  const key = location.hash.slice(1);
  const target = key ? document.getElementById(key) : null;
  const region = target?.closest('.world-region') ?? pageRegions[0];
  for (const page of pageRegions) page.hidden = page !== region;
  for (const link of offlineNav) {
    if (link.dataset.regionNav === region.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (target === region) window.scrollTo(0, 0);
  else if (target) requestAnimationFrame(() => target.scrollIntoView());
}

if (pageRegions.length > 1) {
  addEventListener('hashchange', followHash);
  followHash();
}

function renderCard(index) {
  activeIndex = Math.min(Math.max(0, index), activeCards.length - 1);
  const card = activeCards[activeIndex].previousElementSibling.cloneNode(true);
  card.querySelector('.headshot').loading = 'eager';
  card.querySelector('h4').id = 'active-leader';
  dialog.setAttribute('aria-labelledby', 'active-leader');
  viewer.replaceChildren(card);
  position.textContent = (activeIndex + 1) + ' / ' + activeCards.length;
  previous.disabled = activeIndex === 0;
  next.disabled = activeIndex === activeCards.length - 1;
}

document.querySelector('main').addEventListener('click', (event) => {
  const button = event.target.closest('.open-card');
  if (!button) return;
  opener = button;
  activeCards = [...button.closest('.world-region').querySelectorAll('.open-card')];
  renderCard(activeCards.indexOf(button));
  dialog.showModal();
});

function browse(offset) {
  const focus = document.activeElement;
  renderCard(activeIndex + offset);
  if (focus === previous && previous.disabled) next.focus();
  if (focus === next && next.disabled) previous.focus();
}

previous.addEventListener('click', () => browse(-1));
next.addEventListener('click', () => browse(1));
document.querySelector('#close-viewer').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  browse(event.key === 'ArrowLeft' ? -1 : 1);
});
dialog.addEventListener('close', () => {
  dialog.removeAttribute('aria-labelledby');
  viewer.replaceChildren();
  opener?.focus({ preventScroll: true });
});
