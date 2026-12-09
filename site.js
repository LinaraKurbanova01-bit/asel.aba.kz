const header = document.querySelector('.site-header');
const menuButton = header.querySelector('.menu-toggle');
const menuIcon = menuButton.querySelector('use');
const menu = document.querySelector('#site-nav');
const narrowScreen = window.matchMedia('(max-width: 800px)');

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  menuIcon.setAttribute('href', open ? '#icon-close' : '#icon-menu');
}

header.dataset.menuReady = '';
menuButton.hidden = false;
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !narrowScreen.matches) return;
  setMenu(false);
  const section = document.querySelector(link.hash);
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
});
narrowScreen.addEventListener('change', () => setMenu(false));
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const gallery = document.querySelector('#gallery-dialog');
const galleryItems = [...document.querySelectorAll('.gallery-link')];
const galleryImage = gallery.querySelector('img');
const galleryCaption = document.querySelector('#gallery-caption');
let galleryIndex = 0;
let galleryOpener;

function showPhoto(index) {
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  const description = item.querySelector('img').alt;
  galleryImage.src = item.href;
  galleryImage.alt = description;
  galleryCaption.textContent = `${galleryIndex + 1} из ${galleryItems.length} · ${description}`;
}

if (typeof gallery.showModal === 'function') {
  galleryItems.forEach((item, index) => item.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    galleryOpener = item;
    showPhoto(index);
    gallery.showModal();
  }));
  gallery.querySelector('.dialog-close').addEventListener('click', () => gallery.close());
  gallery.querySelector('.dialog-next').addEventListener('click', () => showPhoto(galleryIndex + 1));
  gallery.querySelector('.dialog-previous').addEventListener('click', () => showPhoto(galleryIndex - 1));
  gallery.addEventListener('click', (event) => {
    if (event.target === gallery) gallery.close();
  });
  gallery.addEventListener('keydown', (event) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    showPhoto(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
  });
  gallery.addEventListener('close', () => galleryOpener?.focus({ preventScroll: true }));
}

const mapButton = document.querySelector('#map-trigger');
mapButton.hidden = false;
mapButton.addEventListener('click', () => {
  const map = document.createElement('iframe');
  map.title = 'Интерактивная карта: г. Шымкент, ул. Казыбек Би, 44';
  map.referrerPolicy = 'no-referrer';
  map.src = 'https://www.openstreetmap.org/export/embed.html?bbox=69.60160%2C42.32055%2C69.61078%2C42.32436&layer=mapnik&marker=42.322454%2C69.606193';
  document.querySelector('#map-panel').replaceChildren(map);
  map.focus({ preventScroll: true });
});

const bookingForm = document.querySelector('#booking-form');
const bookingStatus = document.querySelector('#booking-status');
const bookingFallback = document.querySelector('#booking-fallback');
const directBooking = document.querySelector('.booking-direct');
const parentName = document.querySelector('#parent-name');
const contactPhone = document.querySelector('#contact-phone');
const childAge = document.querySelector('#child-age');
const comment = document.querySelector('#comment');

bookingForm.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
  bookingStatus.hidden = true;
  bookingFallback.removeAttribute('href');
});
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const phone = contactPhone.value.trim();
  const digits = phone.replace(/\D/g, '');
  parentName.setCustomValidity(parentName.value.trim() ? '' : 'Введите ваше имя.');
  childAge.setCustomValidity(childAge.value.trim() ? '' : 'Укажите возраст ребёнка.');
  const validPhone = /^\+?[\d\s()-]+$/.test(phone) && digits.length >= 7 && digits.length <= 15;
  contactPhone.setCustomValidity(validPhone ? '' : 'Введите номер телефона: от 7 до 15 цифр.');
  if (!bookingForm.reportValidity()) return;

  const message = [
    'Здравствуйте! Хочу записаться на бесплатную консультацию в ASEL Center.',
    `Имя родителя: ${parentName.value.trim()}`,
    `Телефон: ${phone}`,
    `Возраст ребёнка: ${childAge.value.trim()}`,
  ];
  if (comment.value.trim()) message.push(`Комментарий: ${comment.value.trim()}`);
  const destination = new URL(directBooking.href);
  destination.searchParams.set('text', message.join('\n'));
  bookingFallback.href = destination.href;
  bookingStatus.hidden = false;
  window.open(destination.href, '_blank', 'noopener,noreferrer');
});
bookingForm.hidden = false;
directBooking.hidden = true;

const privacy = document.querySelector('#privacy');
function openPrivacy() {
  if (window.location.hash === '#privacy') privacy.open = true;
}
window.addEventListener('hashchange', openPrivacy);
document.querySelectorAll('a[href="#privacy"]').forEach((link) => {
  link.addEventListener('click', () => { privacy.open = true; });
});
openPrivacy();

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal-in');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -36px 0px' });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
}
