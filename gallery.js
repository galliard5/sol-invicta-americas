const cards = [...document.querySelectorAll('.open-card')];
const dialog = document.querySelector('#leader-viewer');
const viewer = document.querySelector('#viewer-card');
const position = document.querySelector('#viewer-position');
const previous = document.querySelector('#previous-leader');
const next = document.querySelector('#next-leader');
let activeIndex = 0;
let opener;

function renderCard(index) {
  activeIndex = Math.min(Math.max(0, index), cards.length - 1);
  const card = cards[activeIndex].previousElementSibling.cloneNode(true);
  card.querySelector('.headshot').loading = 'eager';
  card.querySelector('h4').id = 'active-leader';
  dialog.setAttribute('aria-labelledby', 'active-leader');
  viewer.replaceChildren(card);
  position.textContent = (activeIndex + 1) + ' / ' + cards.length;
  previous.disabled = activeIndex === 0;
  next.disabled = activeIndex === cards.length - 1;
}

cards.forEach((button, index) => {
  button.addEventListener('click', () => {
    opener = button;
    renderCard(index);
    dialog.showModal();
  });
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
