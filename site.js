'use strict';

const menuButton = document.querySelector('#menu-button');
const menu = document.querySelector('#mobile-menu');
const desktop = window.matchMedia('(min-width: 801px)');

if (typeof menu.showModal === 'function') {
  document.documentElement.classList.add('enhanced');
  menuButton.hidden = false;
  menuButton.addEventListener('click', () => {
    menu.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
  });

  menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', String(menu.open)));
  menu.querySelector('.menu-close').addEventListener('click', () => menu.close());
  menu.addEventListener('click', (event) => {
    if (event.target === menu) {
      const bounds = menu.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) menu.close();
      return;
    }

    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    menu.close();
    const section = document.querySelector(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
  desktop.addEventListener('change', (event) => {
    if (event.matches && menu.open) menu.close();
  });
}

const input = document.querySelector('#price-search');
const rows = [...document.querySelectorAll('.price-table tbody tr')];
const filters = [...document.querySelectorAll('.filter')];
const table = document.querySelector('.price-table');
const empty = document.querySelector('.empty');
const count = document.querySelector('#price-count');
const more = document.querySelector('#price-more');
const priceBottom = document.querySelector('.price-bottom');
const pageSize = 8;
const normalize = (value) => value.toLocaleLowerCase('uk').normalize('NFKD').trim().replace(/[’ʼ]/g, "'");
const searchable = rows.map((row) => normalize(row.querySelector('th').textContent));
let category = '';
let expanded = false;

function showPrices() {
  const terms = normalize(input.value).split(/\s+/).filter(Boolean);
  let matches = 0;
  let visible = 0;
  for (const [index, row] of rows.entries()) {
    const match = (!category || row.dataset.category === category) && terms.every((term) => searchable[index].includes(term));
    if (match) matches++;
    row.hidden = !match || (!expanded && matches > pageSize);
    if (!row.hidden) visible++;
  }
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.category === category));
  table.hidden = matches === 0;
  empty.hidden = matches !== 0;
  priceBottom.hidden = matches === 0;
  more.hidden = matches <= pageSize;
  more.textContent = expanded ? 'Згорнути список' : 'Показати всі ціни';
  count.textContent = matches ? `Показано ${visible} з ${matches}` : '';
}

input.addEventListener('input', () => {
  expanded = false;
  showPrices();
});
for (const filter of filters) {
  filter.addEventListener('click', () => {
    category = filter.dataset.category;
    expanded = false;
    showPrices();
  });
}
for (const link of document.querySelectorAll('[data-price-filter]')) {
  link.addEventListener('click', () => {
    const selection = link.dataset.priceFilter;
    const isCategory = filters.some((filter) => filter.dataset.category === selection);
    category = isCategory ? selection : '';
    input.value = isCategory ? '' : selection;
    expanded = false;
    showPrices();
    document.querySelector('#price-title').focus({ preventScroll: true });
  });
}
more.addEventListener('click', () => {
  expanded = !expanded;
  showPrices();
  if (!expanded) document.querySelector('#price-title').scrollIntoView({ block: 'start' });
});
document.querySelector('.price-controls').hidden = false;
showPrices();

const lightbox = document.querySelector('#lightbox');
if (typeof lightbox.showModal === 'function') {
  const photo = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  for (const link of document.querySelectorAll('[data-gallery]')) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      caption.textContent = photo.alt;
      lightbox.showModal();
    });
  }
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      const bounds = lightbox.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) lightbox.close();
    }
  });
}
