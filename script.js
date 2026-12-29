const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const readStorage = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const writeStorage = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage is optional */ }
};

const state = { cart: readStorage('vanello_cart', []), filter: 'Todos' };
document.documentElement.classList.add('page-ready');

const cartDrawer = $('[data-cart-drawer]');
const overlay = $('[data-overlay]');
const searchPanel = $('[data-search-panel]');
const productModal = $('[data-product-modal]');
const checkoutModal = $('[data-checkout-modal]');
const clientModal = $('[data-client-modal]');
const toast = $('[data-toast]');
let activeProduct = null;
let activeQuantity = 1;

function toggleLayer(layer, shouldOpen) {
  layer.classList.toggle('is-open', shouldOpen);
  layer.setAttribute('aria-hidden', String(!shouldOpen));
}

function openCart() {
  toggleLayer(cartDrawer, true);
  toggleLayer(overlay, true);
  document.body.classList.add('drawer-open');
}

function closeCart() {
  toggleLayer(cartDrawer, false);
  toggleLayer(overlay, false);
  document.body.classList.remove('drawer-open');
}

function openSearch() {
  toggleLayer(searchPanel, true);
  document.body.classList.add('search-open');
  window.setTimeout(() => $('[data-search-input]')?.focus(), 160);
}

function closeSearch() {
  toggleLayer(searchPanel, false);
  document.body.classList.remove('search-open');
}

function parsePrice(price) {
  return Number(String(price).replace('.', '').replace(',', '.'));
}

function formatPrice(value) {
  return Number(value).toFixed(2).replace('.', ',');
}

function formatTotal() {
  return formatPrice(state.cart.reduce((total, item) => total + parsePrice(item.price) * item.quantity, 0));
}

function saveCart() {
  writeStorage('vanello_cart', state.cart);
}

function renderCart() {
  const items = $('[data-cart-items]');
  const count = state.cart.reduce((total, item) => total + item.quantity, 0);
  $('[data-cart-count]').textContent = count;
  $('[data-cart-total]').textContent = formatTotal();
  if (!state.cart.length) {
    items.innerHTML = '<div class="cart-empty">Seu carrinho está esperando<br />por uma boa descoberta.</div>';
    return;
  }
  items.innerHTML = state.cart.map((item) => `
    <div class="cart-line">
      <img class="cart-line-thumb" src="${item.image || 'assets/vanellos-logo.png'}" alt="" />
      <div><p>${item.name}</p><small>${item.quantity} × R$ ${item.price}</small></div>
      <div class="cart-line-side"><strong>R$ ${formatPrice(parsePrice(item.price) * item.quantity)}</strong><button class="cart-remove" type="button" data-remove="${item.name}" aria-label="Remover ${item.name}">×</button></div>
    </div>
  `).join('');
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function addToCart(name, price, image, quantity = 1) {
  const existing = state.cart.find((item) => item.name === name);
  if (existing) existing.quantity += quantity;
  else state.cart.push({ name, price, image, quantity });
  saveCart();
  renderCart();
  showToast(`${name} foi para o carrinho.`);
}

function removeFromCart(name) {
  state.cart = state.cart.filter((item) => item.name !== name);
  saveCart();
  renderCart();
  showToast('Produto removido do carrinho.');
}

function applyFilter(filter) {
  state.filter = filter;
  $$('.filter-button').forEach((button) => button.classList.toggle('is-active', button.dataset.filter === filter));
  let visible = 0;
  $$('[data-product]').forEach((product) => {
    const show = filter === 'Todos' || product.dataset.category === filter;
    product.hidden = !show;
    if (show) visible += 1;
  });
  $('[data-empty-state]').hidden = visible !== 0;
}

function productFromCard(card) {
  return {
    name: card.dataset.name,
    category: card.dataset.category,
    price: card.dataset.price,
    image: $('img', card)?.src,
    description: card.dataset.description || 'Uma escolha Vanello para deixar o cotidiano mais simples, bonito e com mais intenção.'
  };
}

function openProduct(product) {
  activeProduct = product;
  activeQuantity = 1;
  $('[data-product-modal-image]').src = product.image;
  $('[data-product-modal-image]').alt = product.name;
  $('[data-product-modal-category]').textContent = product.category;
  $('[data-product-modal-name]').textContent = product.name;
  $('[data-product-modal-price]').textContent = product.price;
  $('[data-product-modal-description]').textContent = product.description;
  $('[data-product-quantity]').textContent = activeQuantity;
  toggleLayer(productModal, true);
}

function closeProduct() { toggleLayer(productModal, false); }

function renderCheckoutSummary() {
  $('[data-checkout-total]').textContent = formatTotal();
}

function openCheckout() {
  if (!state.cart.length) {
    showToast('Adicione um produto para continuar.');
    return;
  }
  renderCheckoutSummary();
  $('[data-checkout-form-view]').hidden = false;
  $('[data-checkout-success]').hidden = true;
  toggleLayer(checkoutModal, true);
}

function closeCheckout() { toggleLayer(checkoutModal, false); }
function openClient() { toggleLayer(clientModal, true); }
function closeClient() { toggleLayer(clientModal, false); }

$('[data-cart-toggle]').addEventListener('click', openCart);
$('[data-cart-close]').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
$('[data-search-toggle]').addEventListener('click', openSearch);
$('[data-search-close]').addEventListener('click', closeSearch);
$('[data-product-close]').addEventListener('click', closeProduct);
$('[data-checkout-close]').addEventListener('click', closeCheckout);
$('[data-checkout]').addEventListener('click', openCheckout);
$('[data-checkout-done]').addEventListener('click', closeCheckout);
$$('[data-client-open]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); openClient(); }));
$('[data-client-close]').addEventListener('click', closeClient);
clientModal.addEventListener('click', (event) => { if (event.target === clientModal) closeClient(); });

$('[data-menu-toggle]').addEventListener('click', (event) => {
  const nav = $('[data-mobile-nav]');
  const isOpen = nav.classList.toggle('is-open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});

$$('[data-mobile-nav] a').forEach((link) => link.addEventListener('click', () => {
  $('[data-mobile-nav]').classList.remove('is-open');
  $('[data-menu-toggle]').setAttribute('aria-expanded', 'false');
}));

$$('[data-add]').forEach((button) => button.addEventListener('click', (event) => {
  event.stopPropagation();
  const image = $('img', button.closest('.product-card'))?.src;
  addToCart(button.dataset.add, button.dataset.price, image);
}));

$$('[data-product]').forEach((card) => card.addEventListener('click', (event) => {
  if (event.target.closest('button')) return;
  openProduct(productFromCard(card));
}));

$$('.favorite-button').forEach((button) => button.addEventListener('click', (event) => {
  event.stopPropagation();
  const isFavorite = button.classList.toggle('is-favorite');
  button.textContent = isFavorite ? '♥' : '♡';
  showToast(isFavorite ? 'Adicionado aos favoritos.' : 'Removido dos favoritos.');
}));

$$('.filter-button').forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
$$('[data-category]').forEach((link) => link.addEventListener('click', () => {
  const category = link.dataset.category;
  const match = { 'Casa e decoração': 'Casa', 'Beleza e cuidado': 'Beleza', 'Tecnologia e acessórios': 'Tech', 'Para você': 'Todos' }[category];
  if (match) applyFilter(match);
}));

$('[data-search-input]').addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  const matching = $$('[data-product]').filter((product) => product.dataset.name.toLowerCase().includes(query));
  $('[data-search-result]').textContent = query ? `${matching.length} ${matching.length === 1 ? 'resultado encontrado' : 'resultados encontrados'} na seleção atual.` : '';
});

$('[data-cart-items]').addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) removeFromCart(removeButton.dataset.remove);
});

$('[data-quantity-minus]').addEventListener('click', () => {
  activeQuantity = Math.max(1, activeQuantity - 1);
  $('[data-product-quantity]').textContent = activeQuantity;
});

$('[data-quantity-plus]').addEventListener('click', () => {
  activeQuantity += 1;
  $('[data-product-quantity]').textContent = activeQuantity;
});

$('[data-product-modal-add]').addEventListener('click', () => {
  if (!activeProduct) return;
  addToCart(activeProduct.name, activeProduct.price, activeProduct.image, activeQuantity);
  closeProduct();
});

$('[data-newsletter-form]').addEventListener('submit', (event) => {
  event.preventDefault();
  $('[data-form-feedback]').textContent = 'Pronto. A próxima carta é sua.';
  event.currentTarget.reset();
});

$('[data-client-form]').addEventListener('submit', (event) => {
  event.preventDefault();
  const customer = Object.fromEntries(new FormData(event.currentTarget).entries());
  const customers = readStorage('vanello_customers', []);
  const existing = customers.findIndex((item) => item.email.toLowerCase() === customer.email.toLowerCase());
  const record = { ...customer, id: existing >= 0 ? customers[existing].id : `CLI-${Date.now().toString().slice(-6)}`, createdAt: existing >= 0 ? customers[existing].createdAt : new Date().toISOString(), updatedAt: new Date().toISOString() };
  if (existing >= 0) customers[existing] = record; else customers.unshift(record);
  writeStorage('vanello_customers', customers);
  $('[data-client-feedback]').textContent = 'Cadastro realizado com sucesso.';
  event.currentTarget.reset();
});

$('[data-checkout-form]').addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const order = {
    id: `VNL-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    customer: Object.fromEntries(formData.entries()),
    items: state.cart,
    total: formatTotal(),
    status: 'Novo pedido'
  };
  const orders = readStorage('vanello_orders', []);
  writeStorage('vanello_orders', [order, ...orders]);
  const customers = readStorage('vanello_customers', []);
  const customer = order.customer;
  const customerIndex = customers.findIndex((item) => item.email.toLowerCase() === customer.email.toLowerCase());
  const customerRecord = { ...customer, id: customerIndex >= 0 ? customers[customerIndex].id : `CLI-${Date.now().toString().slice(-6)}`, createdAt: customerIndex >= 0 ? customers[customerIndex].createdAt : new Date().toISOString(), updatedAt: new Date().toISOString() };
  if (customerIndex >= 0) customers[customerIndex] = customerRecord; else customers.unshift(customerRecord);
  writeStorage('vanello_customers', customers);
  state.cart = [];
  saveCart();
  renderCart();
  closeCart();
  $('[data-checkout-form-view]').hidden = true;
  $('[data-checkout-success]').hidden = false;
  showToast(`Pedido ${order.id} registrado.`);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  closeCart();
  closeSearch();
  closeProduct();
  closeCheckout();
  closeClient();
});

$('[data-year]').textContent = new Date().getFullYear();
renderCart();

const revealItems = $$('.feature-strip, .categories, .products-section, .editorial, .newsletter');
const revealCards = $$('.product-card');
revealItems.forEach((item) => item.classList.add('reveal'));
revealCards.forEach((item, index) => {
  item.classList.add('reveal-card');
  item.style.setProperty('--reveal-delay', `${Math.min(index * 70, 210)}ms`);
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  $$('.reveal, .reveal-card').forEach((item) => revealObserver.observe(item));
} else {
  $$('.reveal, .reveal-card').forEach((item) => item.classList.add('is-visible'));
}

const promoBanner = $('[data-promo-banner]');
$('[data-promo-close]').addEventListener('click', () => {
  promoBanner.classList.add('is-dismissed');
  window.setTimeout(() => { promoBanner.hidden = true; }, 260);
});

const privacyBanner = $('[data-privacy-banner]');
function setPrivacyConsent(level) {
  writeStorage('vanello_lgpd_consent', { level, at: new Date().toISOString() });
  privacyBanner.classList.add('is-dismissed');
  window.setTimeout(() => { privacyBanner.hidden = true; privacyBanner.classList.remove('is-dismissed'); }, 260);
}
if (!readStorage('vanello_lgpd_consent', null)) privacyBanner.hidden = false;
$('[data-privacy-accept]').addEventListener('click', () => setPrivacyConsent('all'));
$('[data-privacy-essential]').addEventListener('click', () => setPrivacyConsent('necessary'));
