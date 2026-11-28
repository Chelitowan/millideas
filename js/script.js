/* ================================================================
   M.I.L.L. IDEAS - main.js
   Valores de contacto y pago
================================================================ */
 
/* ================================================================
   CONFIG
================================================================ */
const WA_NUMBER  = '5491158569290';
const MP_ALIAS   = 'chelitowan.mp';
 
/* ================================================================
   INIT
================================================================ */
AOS.init({ duration: 700, once: true, offset: 60 });
 
const fmt = n => '$' + Number(n).toLocaleString('es-AR');
 
function showToast(msg, icon = 'fa-check-circle') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<i class="fas ${icon}"></i> ${msg}`;
  c.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transition = 'opacity .4s';
    setTimeout(() => t.remove(), 400);
  }, 3200);
}
 
/* ================================================================
   ORDER STATE - con localStorage
=============================================================== */
const STORAGE_KEY = 'millideas_cart';

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const items = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(items)) return [];
    return items.filter(item =>
      item &&
      Number.isFinite(item.id) &&
      typeof item.name === 'string' &&
      item.name.length > 0 &&
      Number.isFinite(item.price) &&
      item.price > 0 &&
      Number.isInteger(item.qty) &&
      item.qty > 0 &&
      typeof item.size === 'string' &&
      typeof item.colorName === 'string'
    );
  } catch (error) {
    console.error('No se pudo leer el pedido guardado.', error);
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orderItems));
}

let orderItems = loadCart();
 
function updateOrderSummary() {
  const el    = document.getElementById('checkout-items');
  const totEl = document.getElementById('checkout-total');
  const antEl = document.getElementById('anticipo-amount');
  const clearBtn = document.getElementById('clear-order-btn');
  clearBtn.disabled = orderItems.length === 0;
 
  if (!orderItems.length) {
    el.innerHTML = '<p class="empty-order">Todavía no agregaste productos. <a href="#personalizar">Personalizá uno.</a></p>';
    totEl.textContent = '$0';
    antEl.textContent = '$0';
    return;
  }
 
  let total = 0;
  el.replaceChildren();
  orderItems.forEach((item, i) => {
    const sub = item.price * item.qty;
    total += sub;
    const row = document.createElement('div');
    row.className = 'order-item';

    const details = document.createElement('div');
    const name = document.createElement('div');
    name.className = 'order-item-name';
    name.textContent = item.name;
    const options = document.createElement('div');
    options.className = 'order-item-options';
    options.textContent = `Talle ${item.size}${item.colorName ? ' · ' + item.colorName : ''} · ×${item.qty}`;
    details.append(name, options);

    const actions = document.createElement('div');
    actions.className = 'order-item-actions';
    const price = document.createElement('span');
    price.className = 'order-item-price';
    price.textContent = fmt(sub);
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-order-item';
    removeBtn.setAttribute('aria-label', `Eliminar ${item.name} del pedido`);
    removeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
    removeBtn.addEventListener('click', () => removeItem(i));
    actions.append(price, removeBtn);

    row.append(details, actions);
    el.appendChild(row);
  });
 
  totEl.textContent = fmt(total);
  antEl.textContent = fmt(Math.round(total / 2));
}
 
function removeItem(i) {
  const removed = orderItems[i];
  orderItems.splice(i, 1);
  saveCart();
  updateOrderSummary();
  if (removed) updateProductButton(removed.id);
  showToast('Ítem eliminado', 'fa-trash');
}

function clearOrder() {
  if (!orderItems.length || !window.confirm('¿Querés vaciar todo el pedido?')) return;
  orderItems = [];
  saveCart();
  updateOrderSummary();
  PRODUCTS.forEach(product => updateProductButton(product.id));
  showToast('Pedido vaciado', 'fa-trash');
}

document.getElementById('clear-order-btn').addEventListener('click', clearOrder);
 
/* ================================================================
   NAVBAR - scroll spy + hamburguesa
================================================================ */
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
  const sections = document.querySelectorAll('section[id]');
  let cur = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
  document.querySelectorAll('.nav-links a').forEach(a =>
    a.classList.toggle('active', a.getAttribute('href') === '#' + cur)
  );
});
 
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
 
hamburger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
});
 
document.querySelectorAll('.mobile-link').forEach(a =>
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  })
);

const waButton = document.querySelector('.wa-btn');
const overlapTargets = document.querySelectorAll('.hero-actions, #productos, #pay-btn, .swiper-button-next, .swiper-button-prev');
if ('IntersectionObserver' in window) {
  const visibleTargets = new Set();
  const overlapObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) visibleTargets.add(entry.target);
      else visibleTargets.delete(entry.target);
    });
    waButton.classList.toggle('wa-btn-hidden', visibleTargets.size > 0);
  });
  overlapTargets.forEach(target => overlapObserver.observe(target));
}
 
/* ================================================================
   CATÁLOGO DE PRODUCTOS
================================================================ */
const PRODUCTS = [
  { id:1, name:'Remera Spun/Modal', desc:'100% algodón, DTF full color', price:12000, badge:'Sublimación', img:'assets/remera-modal.PNG' },
  { id:2, name:'Remera Algodon', desc:'Algodón peinado, corte slim fit', price:20000, badge:'DTF', img:'assets/remera-algodon.JPG' },
  { id:38, name:'Remera Manga Larga', desc:'Algodón manga larga, ideal para frío', price:22000, badge:'DTF', img:'assets/remera-algodon-manga-larga.png' },
  { id:46, name:'Remera Ranglan', desc:'Manga ranglán, ideal para deporte', price:13000, badge:'Sublimación', img:'assets/remera-ranglan-adulto.png' },
  { id:3, name:'Chomba Algodon', desc:'Algodón calidad premium, cierre botones', price:28000, badge:'DTF', img:'assets/chomba-algodon.png' },
  { id:4, name:'Buzo Canguro', desc:'Fleece premium, capucha y canguro', price:48000, badge:'DTF', img:'assets/buzo-canguro.png' },
  { id:5, name:'Buzo Cuello Redondo', desc:'Fleece premium, cuello redondo', price:44000, badge:'DTF', img:'assets/buzo-canguro.png' },
  { id:6, name:'Campera Algodon', desc:'Algodón premium, cierre YKK', price:52000, badge:'DTF', img:'assets/campera-algodon-adulto.png' },
  { id:7, name:'Taza Cerámica', desc:'Sublimación 360°, apto microondas', price:9000, badge:'Sublimación', img:'assets/taza-ceramica.JPG' },
  { id:8, name:'Taza Polímero', desc:'Resistente, apta lavavajillas', price:7500, badge:'Sublimación', img:'assets/taza-polimero.png' },
  { id:9, name:'Taza Mágica', desc:'Diseño revelado por temperatura', price:16000, badge:'Sublimación', img:'assets/taza-magica.PNG' },
  { id:10, name:'Chop Cerámica', desc:'Cerámica de calidad premium', price:8000, badge:'Sublimación' },
  { id:11, name:'Chop Esmerilado', desc:'Vidrio esmerilado, diseño full color', price:9000, badge:'Sublimación', img:'assets/chop-esmerilado.png' },
  { id:12, name:'Chop Polímero', desc:'Resistente, ideal para uso diario', price:7500, badge:'Sublimación', img:'assets/chop-polimero.JPG' },
  { id:13, name:'Mate Polímero', desc:'Polímero resistente, diseño full color', price:6000, badge:'Sublimación', img:'assets/mate-polimero.png' },
  { id:14, name:'Mate Cerámica', desc:'Cerámica premium, diseño personalizado', price:7000, badge:'Sublimación' },
  { id:15, name:'Mate Mágico', desc:'Diseño revelado por temperatura', price:8000, badge:'Sublimación' },
  { id:16, name:'Cartuchera', desc:'Neoprene/Cordura, duradera', price:4500, badge:'Sublimación', img:'assets/cartucheras.PNG' },
  { id:17, name:'Monedero', desc:'Neoprene/Cordura, práctica', price:4500, badge:'Sublimación', img:'assets/cartucheras.PNG' },
  { id:18, name:'Bolso Morral', desc:'Cordura, para diario o viaje', price:12000, badge:'Sublimación', img:'assets/mochilas.png' },
  { id:19, name:'Botinero', desc:'Cordura, resistente al agua', price:10000, badge:'Sublimación', img:'assets/botinero.PNG' },
  { id:20, name:'Llavero Camiseta', desc:'Polímero, forma de camiseta', price:1500, badge:'Sublimación', img:'assets/llaveros-polimero-camiseta.png' },
  { id:21, name:'Llavero Hueso', desc:'Polímero, forma de hueso', price:1500, badge:'Sublimación' },
  { id:22, name:'Llavero Circular', desc:'Polímero, redondos', price:1500, badge:'Sublimación' },
  { id:23, name:'Llavero Corazón', desc:'Polímero, forma de corazón', price:1500, badge:'Sublimación' },
  { id:45, name:'Cinta Etiqueta', desc:'Cinta de 1 metro para etiquetar', price:2500, badge:'Sublimación', img:'assets/cinta-para-etiqueta.png' },
  { id:25, name:'Llavero Gota', desc:'Polímero, forma de gota', price:1500, badge:'Sublimación' },
  { id:26, name:'Llavero Rectangular', desc:'Polímero, forma rectangular', price:1500, badge:'Sublimación', img:'assets/llavero-polimero-rectangular.JPG' },
  { id:27, name:'Llavero Cruz', desc:'Polímero, forma de cruz', price:1500, badge:'Sublimación' },
  { id:28, name:'Llavero Pez', desc:'Polímero, forma de pez', price:1500, badge:'Sublimación' },
  { id:29, name:'Aritos Polímero', desc:'Polímero, forma de aritos', price:1500, badge:'Sublimación', img:'assets/aritos-polimero.png' },
  { id:30, name:'Medalla Polímero', desc:'Polímero 5×5cm, para eventos', price:2000, badge:'Sublimación', img:'assets/medallas-polimero.PNG' },
  { id:31, name:'Credencial', desc:'8,5×5cm, para identificación', price:2500, badge:'Sublimación' },
  { id:32, name:'Stickers A4', desc:'Stickers hoja A4, diversos diseños', price:3500, badge:'Sublimación', img:'assets/stickers.PNG' },
  { id:33, name:'Palanquera Auto', desc:'Para auto, resistente al sol', price:7000, badge:'Sublimación', img:'assets/palanquera.PNG' },
  { id:34, name:'Canilleras Niño', desc:'Protección para niño', price:3500, badge:'Sublimación' },
  { id:35, name:'Canilleras Adulto', desc:'Protección para adulto', price:4500, badge:'Sublimación' },
  { id:36, name:'Vaso Térmico', desc:'Polímero con tapa, mantiene temperatura', price:8500, badge:'Sublimación', img:'assets/jarro-termico-polimero.png' },
  { id:37, name:'Gorra Trucker', desc:'Diseño trucker, tela resistente', price:9500, badge:'Sublimación', img:'assets/gorra-trucker.PNG' },
  { id:44, name:'Gorra Gabardina', desc:'Gabardina premium, elegante', price:11000, badge:'DTF', img:'assets/gorra-gabardina.JPG' },
  { id:41, name:'Almohadón 30x30', desc:'Sublimación full, suave al tacto', price:6000, badge:'Sublimación', img:'assets/almohadon-30x30.png' },
  { id:42, name:'Rompecabezas Chico', desc:'Piezas de polímero, diseño personalizado', price:4500, badge:'Sublimación', img:'assets/rompecabezas-polimero.PNG' },
  { id:43, name:'Cartón A4', desc:'Cartón para sublimación, formato A4', price:2500, badge:'Sublimación', img:'assets/carton-a4.png' },
  { id:47, name:'Set de Jardín', desc:'Set completo para jardín, 3 piezas', price:9000, badge:'Sublimación', img:'assets/set-jardin.png' },
];
 
const productSelect = document.getElementById('product-select');
PRODUCTS.forEach(product => {
  const option = document.createElement('option');
  option.value = product.price;
  option.textContent = `${product.name} - ${fmt(product.price)}`;
  option.dataset.name = product.name;
  productSelect.appendChild(option);
});

(function renderProducts() {
  document.getElementById('products-grid').innerHTML = PRODUCTS.map((p, idx) => `
    <article class="product-card" data-aos="fade-up" data-aos-delay="${Math.min(300, idx * 40)}" data-search="${`${p.name} ${p.desc} ${p.badge}`.toLowerCase()}">
      ${p.img ? `<div class="product-img-wrap">
        <img src="${p.img}" alt="${p.alt || p.name}" loading="lazy" width="600" height="450" />
      </div>` : ''}
      <div class="product-info">
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <p class="product-technique">${p.badge}</p>
        <div class="product-footer">
          <div class="product-cost">
            <div class="product-price">${fmt(p.price)}</div>
            <div class="product-tax">IVA incluido</div>
          </div>
          <div class="product-actions">
            <button class="btn-add" type="button" data-product-id="${p.id}" onclick="quickAdd(${p.id})" aria-label="Agregar ${p.name} al pedido">
              <i class="fas fa-plus" aria-hidden="true"></i>
              <span class="btn-add-label">Agregar</span>
              <span class="btn-add-quantity" hidden></span>
            </button>
            <button class="btn-remove-product" type="button" data-remove-product-id="${p.id}" onclick="removeProduct(${p.id})" aria-label="Quitar ${p.name} del pedido" hidden>
              Quitar
            </button>
          </div>
        </div>
      </div>
    </article>`).join('');
  AOS.refresh();
})();

const catalogSearch = document.getElementById('catalog-search');
const catalogCards = Array.from(document.querySelectorAll('.product-card'));
const catalogCount = document.getElementById('catalog-count');
const catalogEmpty = document.getElementById('catalog-empty');

function normalizeSearch(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

catalogSearch.addEventListener('input', () => {
  const query = normalizeSearch(catalogSearch.value);
  let visibleCount = 0;
  catalogCards.forEach(card => {
    const matches = normalizeSearch(card.dataset.search).includes(query);
    card.hidden = !matches;
    if (matches) visibleCount++;
  });
  catalogCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'producto' : 'productos'}`;
  catalogEmpty.hidden = visibleCount > 0;
});
catalogCount.textContent = `${PRODUCTS.length} productos`;
 
function quickAdd(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const ex = orderItems.find(x => x.id === id);
  if (ex) { ex.qty++; }
  else { orderItems.push({ id: p.id, name: p.name, price: p.price, qty: 1, size: 'M', colorName: '' }); }
  saveCart();
  updateOrderSummary();
  updateProductButton(id);
  showToast(`${p.name} agregado al pedido`);
}

function removeProduct(id) {
  const product = PRODUCTS.find(item => item.id === id);
  const itemIndex = orderItems.findIndex(item => item.id === id);
  if (!product || itemIndex === -1) return;

  orderItems.splice(itemIndex, 1);
  saveCart();
  updateOrderSummary();
  updateProductButton(id);
  showToast(`${product.name} quitado del pedido`, 'fa-undo');
}

function updateProductButton(id) {
  const btn = document.querySelector(`[data-product-id="${id}"]`);
  if (!btn) return;
  const product = PRODUCTS.find(item => item.id === id);
  const card = btn.closest('.product-card');
  const removeBtn = card.querySelector(`[data-remove-product-id="${id}"]`);
  const label = btn.querySelector('.btn-add-label');
  const quantity = btn.querySelector('.btn-add-quantity');
  const ex = orderItems.find(x => x.id === id);

  label.textContent = 'Agregar';
  quantity.textContent = ex ? `×${ex.qty}` : '';
  quantity.hidden = !ex;
  removeBtn.hidden = !ex;
  btn.setAttribute('aria-label', ex
    ? `Agregar otra unidad de ${product.name} al pedido`
    : `Agregar ${product.name} al pedido`);
  card.classList.toggle('is-selected', Boolean(ex));
}
 
/* ================================================================
   PORTFOLIO SWIPER
================================================================ */
const PORTFOLIO = [
  { img:'assets/portfolio/gorras-trucker.JPG', label:'Gorras Trucker · Varios colores' },
  { img:'assets/portfolio/remera-algodon-adulto.JPG', label:'Remera Algodón Adulto · Premium' },
  { img:'assets/portfolio/remera-algodon-adulto1.JPG', label:'Remera Algodón Adulto · Variantes' },
  { img:'assets/portfolio/remera-algodon-nino.JPG', label:'Remera Algodón Niño · Colección 2024' },
  { img:'assets/portfolio/remera-spun-nino1.JPG', label:'Remera Spun Niño · DTF full color' },
  { img:'assets/portfolio/plancha-stickers.JPG', label:'Stickers plancha · Diversos diseños' },
  { img:'assets/portfolio/reloj-cuadrado.JPG', label:'Reloj cuadrado · Sublimación' },
  { img:'assets/fondo-millideas.PNG', label:'Diseños personalizados · Tu idea, nuestro formato' },
];
 
document.getElementById('portfolio-slides').innerHTML = PORTFOLIO.map(p =>
  `<div class="swiper-slide">
    <img src="${p.img}" alt="${p.label}" loading="lazy" />
    <div class="swiper-slide-label">${p.label}</div>
  </div>`
).join('');
 
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
new Swiper('.main-swiper', {
  loop: true,
  grabCursor: true,
  autoplay: reducedMotion ? false : { delay: 4000, disableOnInteraction: false },
  navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  pagination: { el: '.main-swiper .swiper-pagination', clickable: true, dynamicBullets: true },
});
 
/* ================================================================
   SVG PREVIEW - detecta prenda vs taza/mate/chop
================================================================ */
const MUG_KEYWORDS = ['taza', 'chop', 'mate', 'vaso térmico', 'vaso termico'];
 
function isMugProduct(name) {
  return MUG_KEYWORDS.some(k => name.toLowerCase().includes(k));
}
 
let selectedColor     = '#1a1a1a';
let selectedColorName = 'Negro';
let designDataUrl     = null;
 
function setSVGColor(color) {
  ['svg-body', 'svg-sleeve-l', 'svg-sleeve-r'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('fill', color);
  });
}
 
function setSVGDesign(dataUrl) {
  const gi   = document.getElementById('svg-design-img');
  const gh   = document.getElementById('svg-design-hint');
  const mi   = document.getElementById('mug-design-img');
  const mh   = document.getElementById('mug-design-hint');
  const hint = document.getElementById('canvas-hint');
 
  if (dataUrl) {
    if (gi) { gi.setAttribute('href', dataUrl); gi.hidden = false; }
    if (gh) gh.hidden = true;
    if (mi) { mi.setAttribute('href', dataUrl); mi.hidden = false; }
    if (mh) mh.hidden = true;
    if (hint) hint.hidden = true;
  } else {
    if (gi) gi.hidden = true;
    if (gh) gh.hidden = false;
    if (mi) mi.hidden = true;
    if (mh) mh.hidden = false;
  }
}
 
function switchPreviewMode(isMug) {
  document.getElementById('svg-garment').hidden = isMug;
  document.getElementById('svg-mug').hidden = !isMug;
 
  const colorGroup  = document.getElementById('color-group');
  const colorSel    = document.getElementById('color-selector');
  const colorNotice = document.getElementById('color-notice');
 
  if (isMug) {
    colorGroup.style.opacity     = '0.4';
    colorSel.style.pointerEvents = 'none';
    colorNotice.hidden           = false;
    const mb = document.getElementById('mug-body');
    if (mb) mb.setAttribute('fill', '#ffffff');
  } else {
    colorGroup.style.opacity     = '1';
    colorSel.style.pointerEvents = '';
    colorNotice.hidden           = true;
    setSVGColor(selectedColor);
  }
}
 
// Estado inicial
setSVGColor(selectedColor);
setSVGDesign(null);
 
// Cambio de color de prenda
document.querySelectorAll('.color-swatch').forEach(s => {
  s.addEventListener('click', () => {
    document.querySelectorAll('.color-swatch').forEach(x => {
      x.classList.remove('active');
      x.setAttribute('aria-checked', 'false');
    });
    s.classList.add('active');
    s.setAttribute('aria-checked', 'true');
    selectedColor     = s.dataset.color;
    selectedColorName = s.dataset.name;
 
    const sel  = document.getElementById('product-select');
    const name = sel.options[sel.selectedIndex]?.dataset.name || '';
    if (!isMugProduct(name)) setSVGColor(selectedColor);
  });
  s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') s.click(); });
});
 
// Cambio de producto → actualizar tipo de preview
document.getElementById('product-select').addEventListener('change', function () {
  const name = this.options[this.selectedIndex]?.dataset.name || '';
  document.getElementById('preview-title').textContent = 'Vista previa: ' + (name || 'Prenda');
  switchPreviewMode(isMugProduct(name));
  calcPrice();
});
 
// Subida de archivo (drag & drop + click)
const uploadZone  = document.getElementById('upload-zone');
const designInput = document.getElementById('design-input');
 
function handleFile(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('El archivo debe ser una imagen', 'fa-exclamation-circle');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast('La imagen no puede superar los 10 MB', 'fa-exclamation-circle');
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    designDataUrl = e.target.result;
    setSVGDesign(designDataUrl);
  };
  reader.onerror = () => showToast('No se pudo leer la imagen', 'fa-exclamation-circle');
  reader.readAsDataURL(file);
  showToast('Diseño cargado correctamente');
}
 
designInput.addEventListener('change', e => handleFile(e.target.files[0]));
uploadZone.addEventListener('dragover',  e => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
uploadZone.addEventListener('drop', e => {
  e.preventDefault();
  uploadZone.classList.remove('drag-over');
  handleFile(e.dataTransfer.files[0]);
});
 
// Calculadora de precios dinámica
function calcPrice() {
  const sel  = document.getElementById('product-select');
  const qty  = parseInt(document.getElementById('qty-input').value) || 1;
  const base = parseInt(sel.value) || 0;
  document.getElementById('base-price').textContent  = fmt(base);
  document.getElementById('qty-display').textContent = '×' + qty;
  document.getElementById('total-price').textContent = fmt(base * qty);
}
document.getElementById('qty-input').addEventListener('input', calcPrice);
calcPrice();
 
// Agregar ítem al pedido
document.getElementById('add-to-order-btn').addEventListener('click', () => {
  const sel  = document.getElementById('product-select');
  const base = parseInt(sel.value);
  if (!base) { showToast('Seleccioná una prenda o producto primero', 'fa-exclamation-circle'); return; }
 
  const name  = sel.options[sel.selectedIndex].dataset.name;
  const qty   = parseInt(document.getElementById('qty-input').value) || 1;
  const size  = document.getElementById('size-select').value;
  const color = isMugProduct(name) ? '' : selectedColorName;
 
  const ex = orderItems.find(x => x.name === name && x.size === size);
  if (ex) { ex.qty += qty; }
  else { orderItems.push({ id: Date.now(), name, price: base, qty, size, colorName: color }); }

  saveCart();
  updateOrderSummary();
  
  const matchProduct = PRODUCTS.find(p => name.toLowerCase().includes(p.name.toLowerCase()));
  if (matchProduct) updateProductButton(matchProduct.id);
  
  showToast(`${name} agregado · ${fmt(base * qty)}`);
});
 
/* ================================================================
   TABS - dos grupos independientes (Adultos y Niños)
================================================================ */
function setupTabs(groupId) {
  document.querySelectorAll(`#tabs-${groupId} .tab-btn`).forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll(`#tabs-${groupId} .tab-btn`).forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
 
      const suffix = groupId === 'adultos' ? '-a' : '-k';
      document.querySelectorAll('[id^="tab-"]').forEach(p => {
        if (p.id.endsWith(suffix)) p.classList.remove('active');
      });
      document.getElementById('tab-' + btn.dataset.tab)?.classList.add('active');
    });
  });
}
setupTabs('adultos');
setupTabs('ninos');
 
/* ================================================================
   CHECKOUT - construir y enviar mensaje WhatsApp
================================================================ */
function buildWAMsg(nombre, email, tel, dir, notas) {
  const total    = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const anticipo = Math.round(total / 2);
 
  let msg = `*NUEVO PEDIDO - M.I.L.L. IDEAS*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `*Nombre:* ${nombre}\n`;
  msg += `*Email:* ${email}\n`;
  msg += `*Teléfono:* ${tel}\n`;
  msg += `*Dirección:* ${dir}\n`;
  if (notas) msg += `*Notas:* ${notas}\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `*PRODUCTOS:*\n`;
  orderItems.forEach((item, i) => {
    msg += `  ${i + 1}. *${item.name}*\n`;
    msg += `     Talle: ${item.size}`;
    if (item.colorName) msg += ` | Color: ${item.colorName}`;
    msg += ` | Cant: ×${item.qty} | Subtotal: ${fmt(item.price * item.qty)}\n`;
  });
  msg += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `*TOTAL: ${fmt(total)}*\n`;
  msg += `*ANTICIPO 50%: ${fmt(anticipo)}*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `Alias de MercadoPago: *${MP_ALIAS}*\n`;
  msg += `Envío a domicilio. Saldo al entregar.`;
 
  return { msg, total, anticipo };
}
 
function validateForm() {
  const n = document.getElementById('c-nombre').value.trim();
  const e = document.getElementById('c-email').value.trim();
  const t = document.getElementById('c-tel').value.trim();
  const d = document.getElementById('c-dir').value.trim();
 
  if (!n) { showToast('Completá tu nombre', 'fa-exclamation-circle'); return null; }
  if (!e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { showToast('Email inválido', 'fa-exclamation-circle'); return null; }
  if (!t) { showToast('Completá tu teléfono', 'fa-exclamation-circle'); return null; }
  if (!d) { showToast('Completá la dirección de envío', 'fa-exclamation-circle'); return null; }
  if (!orderItems.length) { showToast('No hay ítems en el pedido', 'fa-shopping-bag'); return null; }
 
  return { nombre: n, email: e, tel: t, dir: d, notas: document.getElementById('c-notas').value.trim() };
}
 
document.getElementById('pay-btn').addEventListener('click', () => {
  const data = validateForm();
  if (!data) return;
 
  const { msg, anticipo } = buildWAMsg(data.nombre, data.email, data.tel, data.dir, data.notas);
 
  // Abre WhatsApp con el pedido completo
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
 
  // Muestra los datos de pago para coordinar el anticipo después de confirmar.
  document.getElementById('modal-anticipo').textContent = fmt(anticipo);
  document.getElementById('modal-mp-btn').href = 'https://www.mercadopago.com.ar/';
 
  document.getElementById('confirm-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
});
 
function closeModal() {
  document.getElementById('confirm-modal').classList.remove('open');
  document.body.style.overflow = '';
}
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-close-btn').addEventListener('click', closeModal);
document.getElementById('confirm-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('confirm-modal')) closeModal();
});
 
/* ================================================================
   INIT FINAL
=============================================================== */
updateOrderSummary();
PRODUCTS.forEach(p => updateProductButton(p.id));
 