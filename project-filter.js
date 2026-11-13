export function applyProjectFilter(filter, buttons, cards) {
  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.projectFilter === filter));
  });

  cards.forEach((card) => {
    card.hidden = filter !== 'all' && card.dataset.category !== filter;
  });
}

export function initProjectFilters(root = document) {
  const buttons = [...root.querySelectorAll('[data-project-filter]')];
  const cards = [...root.querySelectorAll('.project-card[data-category]')];

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      applyProjectFilter(button.dataset.projectFilter, buttons, cards);
    });
  });
}

if (typeof document !== 'undefined') {
  initProjectFilters();
}
