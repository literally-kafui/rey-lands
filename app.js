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
  const budget = $('#property-search [name="budget"]').value.trim();
  const size = $('#property-search [name="size"]').value;
  if (budget || size) {
    showToast('Budget and plot-size data need confirmation before filtering.');
  }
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
const detailView = $('#detail-view');
const bookingStages = $$('.booking-stage');
let returnFocus = null;
let selectedService = 'Consultation';
let bookingStep = 0;
let selectedDate = null;
let selectedTime = '09:00';
let selectedPayment = 'Mobile Money';
const stepLabels = ['STEP 01 OF 04 · YOUR DETAILS', 'STEP 02 OF 04 · PREFERRED TIME', 'STEP 03 OF 04 · PAYMENT METHOD', 'STEP 04 OF 04 · REVIEW'];
function setBookingStep(step) {
  bookingStep = step;
  bookingForm.hidden = step !== 0;
  bookingStages.forEach((stage, index) => { stage.hidden = index !== step - 1; });
  bookingNext.hidden = true;
  detailView.hidden = true;
  $('.drawer-progress').hidden = false;
  $('.drawer-step-label').hidden = false;
  $('.drawer-security').hidden = false;
  $('.drawer-step-label').textContent = stepLabels[step];
  $$('.drawer-progress span').forEach((bar, index) => {
    bar.classList.toggle('progress-active', index <= step);
    bar.style.background = index <= step ? 'var(--laterite)' : '';
  });
  if (step === 3) {
    $('.review-service').textContent = selectedService;
    $('.review-date').textContent = `Preferred time · ${selectedDate || 'to confirm'} at ${selectedTime} (${$('#timezone-select').selectedOptions[0].textContent})`;
    $('.review-fee').textContent = `Payment method · ${selectedPayment} · fee to confirm`;
  }
}
function setCurrentDates() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  $$('.date-option').forEach((button, index) => {
    const day = new Date(start);
    day.setDate(day.getDate() + index);
    button.querySelector('b').textContent = day.toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }).toUpperCase();
    button.querySelector('strong').textContent = day.toLocaleDateString('en', { day: '2-digit', timeZone: 'UTC' });
    button.querySelector('small').textContent = day.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }).toUpperCase();
    button.dataset.date = day.toISOString().slice(0, 10);
    if (index === 0) selectedDate = button.dataset.date;
  });
}
setCurrentDates();
function openDrawer({ title = 'Let’s talk it through.', eyebrow = 'A GOOD FIRST STEP', detail = false, kind = 'listing' } = {}) {
  returnFocus = document.activeElement;
  drawerTitle.textContent = title;
  drawerEyebrow.textContent = eyebrow;
  selectedService = title;
  setBookingStep(0);
  if (detail) {
    bookingForm.hidden = true;
    bookingStages.forEach(stage => stage.hidden = true);
    $('.drawer-progress').hidden = true;
    $('.drawer-step-label').hidden = true;
    $('.drawer-security').hidden = true;
    const isPlan = kind === 'plan';
    const isAccount = kind === 'account';
    detailView.innerHTML = isAccount ? `
      <div class="account-tabs" role="tablist" aria-label="Account access"><button type="button" class="account-tab active" role="tab" aria-selected="true" data-account-tab="login">Log in</button><button type="button" class="account-tab" role="tab" aria-selected="false" data-account-tab="register">Create account</button></div>
      <form class="account-form"><label>Email address<input required type="email" autocomplete="email" placeholder="you@example.com" /></label><label>Password<input required type="password" autocomplete="current-password" placeholder="At least 8 characters" /></label><button type="submit" class="button button-dark">Continue <span>↗</span></button></form>
      <div class="account-empty"><span class="account-empty-mark">R</span><h3>Your property journey, in one place.</h3><p>After you sign in, this space can hold your consultation bookings, plan orders and secure downloads.</p><div class="account-empty-list"><span>BOOKINGS <b>—</b></span><span>PLAN ORDERS <b>—</b></span><span>DOWNLOADS <b>—</b></span></div><small>ACCOUNT ACCESS IS A FRONTEND CONCEPT IN THIS PREVIEW.</small></div>` : isPlan ? `
      <div class="detail-visual"><span class="detail-status">SAMPLE CONCEPT · NOT FOR CONSTRUCTION</span></div>
      <p class="eyebrow">3 BEDROOM · SINGLE STOREY</p><h3>Courtyard home</h3>
      <p>A sample starting point for a family home. Ask about a locally reviewed version before building.</p>
      <div class="detail-plan-specs"><span>3 BEDROOMS</span><span>2 BATHROOMS</span><span>PDF · DWG</span></div>
      <h3>What’s in the set</h3><ul class="verification-list"><li>Floor plan <span>Included</span></li><li>Elevations <span>Included</span></li><li>Foundation &amp; roof drawings <span>Included</span></li><li>Door and window schedule <span>Included</span></li></ul>
      <p class="detail-caveat">Price and file availability need confirmation. Plans must be reviewed and adapted by qualified local professionals and approved by the relevant authorities. No construction or regulatory approval is implied.</p>
      <button class="button button-dark detail-action" data-action="checkout">Continue to checkout <span>↗</span></button>` : `
      <div class="detail-visual"><span class="detail-status">DOCUMENTS UNDER REVIEW</span></div>
      <p class="eyebrow">SAMPLE PROPERTY · LOCATION DETAILS TO CONFIRM</p><h3>${title}</h3>
      <p>Request current location details, a site visit and an update on the document review before making a decision.</p>
      <h3>Verification checklist</h3><ul class="verification-list"><li>Site plan <small>IN PROGRESS</small></li><li>Ownership documents <small>IN PROGRESS</small></li><li>Lands Commission search <small>IN PROGRESS</small></li><li>Seller authority <small>IN PROGRESS</small></li></ul>
      <p class="detail-caveat">A document review is not a guarantee of ownership or title. Ask an independent lawyer to review documents and confirm the property before paying.</p>
      <button class="button button-dark detail-action" data-action="enquire">Ask about this property <span>↗</span></button>`;
    detailView.hidden = false;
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
$$('.date-option').forEach(button => button.addEventListener('click', () => {
  $$('.date-option').forEach(option => option.classList.remove('selected'));
  button.classList.add('selected');
  selectedDate = button.dataset.date;
}));
$$('.time-option').forEach(button => button.addEventListener('click', () => {
  $$('.time-option').forEach(option => option.classList.remove('selected'));
  button.classList.add('selected');
  selectedTime = button.textContent;
}));
$$('.payment-option').forEach(button => button.addEventListener('click', () => {
  $$('.payment-option').forEach(option => { option.classList.remove('selected'); option.setAttribute('aria-checked', 'false'); });
  button.classList.add('selected');
  button.setAttribute('aria-checked', 'true');
  selectedPayment = $('b', button).textContent;
}));
bookingStages.forEach((stage, index) => $('.stage-next', stage).addEventListener('click', () => {
  if (index < 2) setBookingStep(index + 2);
  else {
    bookingStages.forEach(item => item.hidden = true);
    $('.drawer-progress').hidden = false;
    $('.drawer-step-label').textContent = 'REQUEST RECEIVED · NEXT STEP TO CONFIRM';
    $$('.drawer-progress span').forEach(bar => { bar.style.background = 'var(--lagoon)'; });
    $('.drawer-security').hidden = true;
    bookingNext.hidden = false;
    $('.booking-success', bookingNext).textContent = '✓';
    $('h3', bookingNext).textContent = 'Your request is ready for confirmation.';
    $('p', bookingNext).textContent = 'We have not charged you. Our team will confirm the time, fee and payment details with you before your booking is final.';
    $('.drawer-done').textContent = 'Back to exploring';
  }
}));
detailView.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  selectedService = button.dataset.action === 'checkout' ? 'Building plan checkout' : `Property enquiry · ${drawerTitle.textContent}`;
  drawerTitle.textContent = selectedService;
  drawerEyebrow.textContent = button.dataset.action === 'checkout' ? 'CHECKOUT · SAMPLE FLOW' : 'BOOK A VIEWING OR ASK A QUESTION';
  detailView.hidden = true;
  setBookingStep(0);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
  if (event.key === 'Tab' && drawer.classList.contains('open')) {
    const focusable = $$('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])', drawer).filter(el => !el.hidden && el.getClientRects().length);
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
$$('.service-book').forEach(button => button.addEventListener('click', () => openDrawer({ title: button.dataset.service, eyebrow: 'BOOK A CONSULTATION' })));
$$('.detail-trigger').forEach(button => button.addEventListener('click', () => openDrawer({
  title: button.dataset.title,
  eyebrow: button.dataset.kind === 'plan' ? 'BUILDING PLAN · SAMPLE' : 'PROPERTY · SAMPLE DETAILS',
  detail: true,
  kind: button.dataset.kind
})));
$$('.footer-links a[href="#account"]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  openDrawer({ title: 'Your Rey account.', eyebrow: 'BOOKINGS · ORDERS · DOWNLOADS', detail: true, kind: 'account' });
}));
$('#contact-button').addEventListener('click', () => openDrawer({ title: 'Talk it through with us.', eyebrow: 'CONTACT DETAILS TO CONFIRM' }));
detailView.addEventListener('click', event => {
  const tab = event.target.closest('[data-account-tab]');
  if (!tab) return;
  $$('.account-tab', detailView).forEach(button => {
    const selected = button === tab;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-selected', String(selected));
  });
  const password = $('.account-form input[type="password"]', detailView);
  password.autocomplete = tab.dataset.accountTab === 'register' ? 'new-password' : 'current-password';
  $('.account-form button', detailView).firstChild.textContent = tab.dataset.accountTab === 'register' ? 'Create account ' : 'Continue ';
});
detailView.addEventListener('submit', event => {
  if (!event.target.matches('.account-form')) return;
  event.preventDefault();
  showToast('Account access will be connected in a later build.');
});
bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  setBookingStep(1);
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
