const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast = $('.toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// Staggered, one-time entrances. Reduced-motion users see the content immediately.
const revealItems = $$('.reveal');
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const siblings = $$('.reveal', entry.target.parentElement);
      entry.target.style.transitionDelay = `${Math.max(0, siblings.indexOf(entry.target)) * 65}ms`;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else revealItems.forEach(item => item.classList.add('is-visible'));

// The mobile navigation stays keyboard reachable and closes after a selection.
const menuToggle = $('.menu-toggle');
const mainNav = $('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  mainNav.classList.toggle('open', open);
});
$$('.main-nav a').forEach(link => link.addEventListener('click', () => {
  menuToggle.setAttribute('aria-expanded', 'false');
  mainNav.classList.remove('open');
}));

// Search and category chips narrow the illustrative catalogue without implying real inventory.
let activeFilter = 'all';
function applyListingFilter() {
  const query = ($('#property-search [name="location"]').value || '').trim().toLowerCase();
  $$('.property-card').forEach(card => {
    const matchesCategory = activeFilter === 'all' || card.dataset.type === activeFilter;
    const matchesLocation = !query || card.dataset.name.toLowerCase().includes(query);
    card.hidden = !(matchesCategory && matchesLocation);
  });
}
$$('.filter-pill').forEach(button => button.addEventListener('click', () => {
  $$('.filter-pill').forEach(pill => pill.classList.remove('active'));
  button.classList.add('active');
  activeFilter = button.dataset.filter;
  applyListingFilter();
}));
$('#property-search').addEventListener('submit', event => {
  event.preventDefault();
  applyListingFilter();
  $('#properties').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  const shown = $$('.property-card').filter(card => !card.hidden).length;
  if (!shown) showToast('No sample listings match that location yet.');
});
$$('.save-button').forEach(button => button.addEventListener('click', () => {
  const saved = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(saved));
  button.textContent = saved ? '♥' : '♡';
  showToast(saved ? 'Saved to your list on this device.' : 'Removed from your saved list.');
}));
$$('.share-button').forEach(button => button.addEventListener('click', async () => {
  const title = button.closest('.property-card').dataset.name;
  try {
    if (navigator.share) await navigator.share({ title: `Rey Lands · ${title}`, url: location.href.split('#')[0] + '#properties' });
    else if (navigator.clipboard) { await navigator.clipboard.writeText(location.href.split('#')[0] + '#properties'); showToast('Property link copied.'); }
    else showToast('Share this page using your browser menu.');
  } catch (error) { if (error.name !== 'AbortError') showToast('Share this page using your browser menu.'); }
}));

// Consultation drawer also hosts listing and plan details, with clear demo data labels.
const drawer = $('#booking-drawer');
const backdrop = $('#drawer-backdrop');
const drawerTitle = $('#drawer-title');
const drawerEyebrow = $('#drawer-eyebrow');
const bookingForm = $('#booking-form');
const bookingNext = $('.booking-next');
let returnFocus = null;
function openDrawer({ title = 'Let’s talk it through.', eyebrow = 'A GOOD FIRST STEP', detail = false } = {}) {
  returnFocus = document.activeElement;
  drawerTitle.textContent = title;
  drawerEyebrow.textContent = eyebrow;
  bookingForm.hidden = detail;
  bookingNext.hidden = true;
  $('.drawer-progress').hidden = detail;
  $('.drawer-step-label').hidden = detail;
  $('.drawer-security').hidden = detail;
  if (detail) {
    bookingNext.hidden = false;
    $('.booking-success', bookingNext).textContent = 'R';
    $('h3', bookingNext).textContent = 'A closer look starts with the right questions.';
    $('p', bookingNext).textContent = 'Listing status, price and verification records still need client confirmation. Ask us for the current document checklist and viewing options.';
    $('.drawer-done').textContent = 'Got it';
  }
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    backdrop.classList.add('visible');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    $('.drawer-close').focus();
  });
}
function closeDrawer() {
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  backdrop.classList.remove('visible');
  document.body.classList.remove('drawer-open');
  setTimeout(() => { backdrop.hidden = true; if (returnFocus?.focus) returnFocus.focus(); }, prefersReducedMotion ? 0 : 350);
}
$('.drawer-close').addEventListener('click', closeDrawer);
$('.drawer-done').addEventListener('click', closeDrawer);
backdrop.addEventListener('click', closeDrawer);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
  if (event.key === 'Tab' && drawer.classList.contains('open')) {
    const focusable = $$('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])', drawer).filter(el => !el.hidden);
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
$$('.service-book').forEach(button => button.addEventListener('click', () => openDrawer({ title: button.dataset.service, eyebrow: 'BOOK A CONSULTATION' })));
$$('.detail-trigger').forEach(button => button.addEventListener('click', () => openDrawer({
  title: button.dataset.title,
  eyebrow: button.dataset.kind === 'plan' ? 'BUILDING PLAN · SAMPLE' : 'PROPERTY · SAMPLE DETAILS',
  detail: true
})));
bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  $('.drawer-progress .progress-active').style.background = 'var(--lagoon)';
  $('.drawer-step-label').textContent = 'REQUEST RECEIVED · NEXT STEP TO CONFIRM';
  bookingForm.hidden = true;
  $('.drawer-security').hidden = true;
  bookingNext.hidden = false;
  $('.booking-success', bookingNext).textContent = '✓';
  $('h3', bookingNext).textContent = 'Thanks for starting the conversation.';
  $('p', bookingNext).textContent = 'Our team will confirm available times, your time zone and any consultation fee before your booking is final.';
  $('.drawer-done').textContent = 'Back to exploring';
  $('.drawer-progress').hidden = false;
  $('.drawer-step-label').hidden = false;
});

// An estimate only: the selected deposit is paid up front, and the balance is split evenly.
const priceRange = $('#price-range');
const depositSelect = $('#deposit-select');
const monthsSelect = $('#months-select');
const money = value => `GHS ${Math.round(value).toLocaleString('en-GH')}`;
function updateEstimate() {
  const price = Number(priceRange.value);
  const deposit = price * Number(depositSelect.value);
  const balance = price - deposit;
  const months = Number(monthsSelect.value);
  $('#price-output').textContent = money(price);
  $('#deposit-output').textContent = money(deposit);
  $('#balance-output').textContent = money(balance);
  $('#monthly-output').textContent = money(balance / months);
  $('#donut').style.background = `conic-gradient(var(--laterite) 0deg ${Number(depositSelect.value) * 360}deg,var(--harmattan) ${Number(depositSelect.value) * 360}deg 360deg)`;
  priceRange.style.background = `linear-gradient(90deg,var(--laterite) ${((price - 50000) / 950000) * 100}%,#d1c2a9 ${((price - 50000) / 950000) * 100}%)`;
}
[priceRange, depositSelect, monthsSelect].forEach(control => control.addEventListener('input', updateEstimate));
updateEstimate();

// Mark the safe-buying checkpoint that is currently in view.
if ('IntersectionObserver' in window) {
  const stepObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    $$('.journey-step').forEach(step => step.classList.remove('active'));
    entry.target.classList.add('active');
  }), { rootMargin: '-42% 0px -42% 0px' });
  $$('.journey-step').forEach(step => stepObserver.observe(step));
}

// Keep the plan filter responsive while the catalogue grows.
$('#bedroom-filter').addEventListener('change', event => {
  const planRow = $('.plan-row');
  const label = $('.plan-row .eyebrow');
  const selected = event.target.value;
  planRow.hidden = selected !== 'all' && selected !== '3';
  if (selected !== 'all' && selected !== '3') showToast(`No ${selected}-bedroom sample plans are published yet.`);
  else label.textContent = 'SAMPLE PLAN · 3 BED · SINGLE STOREY';
});

// Pointer glow is intentionally omitted on touch. Subtle tilt is desktop only and reduced motion safe.
if (window.matchMedia('(pointer:fine)').matches && !prefersReducedMotion) {
  $$('.property-card,.service-card,.quote-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 2}deg) rotateY(${(x - 0.5) * 2}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}
