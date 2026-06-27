'use strict';

// ===== STATE =====
let products = JSON.parse(localStorage.getItem('barkod_products') || '[]');
let cart = JSON.parse(localStorage.getItem('barkod_cart') || '[]');
let html5QrCode = null;
let currentBarcode = '';
let productBackTarget = 'screen-home';

// Demo ürünler (ilk açılışta)
if (products.length === 0) {
  products = [
    { id: 1, barcode: '8699421972038', name: 'Banyo VC Kilidi', price: 2.78, category: 'Yapı', stock: 45 },
    { id: 2, barcode: '8690504010228', name: 'Silgi Beyaz', price: 1.50, category: 'Kırtasiye', stock: 200 },
    { id: 3, barcode: '8690526040085', name: 'Kalem HB 2li', price: 3.25, category: 'Kırtasiye', stock: 150 },
    { id: 4, barcode: '8699748020106', name: 'Dübel 6mm 100lü', price: 12.50, category: 'Yapı', stock: 80 },
    { id: 5, barcode: '8690363021123', name: 'Elektrik Bandı', price: 4.90, category: 'Yapı', stock: 60 },
  ];
  saveProducts();
}

// ===== PERSISTENCE =====
function saveProducts() { localStorage.setItem('barkod_products', JSON.stringify(products)); }
function saveCart()     { localStorage.setItem('barkod_cart',     JSON.stringify(cart));     }

// ===== SCREEN ROUTER =====
const screens = document.querySelectorAll('.screen');
function showScreen(id, back = false) {
  screens.forEach(s => {
    if (s.id === id) {
      s.classList.add('active');
      s.classList.remove('slide-left');
    } else if (s.classList.contains('active')) {
      s.classList.remove('active');
      s.classList.add(back ? '' : 'slide-left');
    } else {
      s.classList.remove('slide-left');
    }
  });
  // update nav
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.screen === id);
  });
  // stop scanner if leaving scanner screen
  if (id !== 'screen-scanner') stopScanner();
}

// ===== BOTTOM NAV =====
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.screen;
    if (target === 'screen-scanner') startScanner();
    showScreen(target);
    updateHomeStats();
    if (target === 'screen-cart') renderCart();
    if (target === 'screen-products') renderProductList();
  });
});

// ===== BACK BUTTONS =====
document.querySelectorAll('.back-btn[data-target]').forEach(btn => {
  btn.addEventListener('click', () => showScreen(btn.dataset.target, true));
});
document.getElementById('product-back-btn').addEventListener('click', () => {
  showScreen(productBackTarget, true);
});

// ===== HOME =====
document.getElementById('btn-scan').addEventListener('click', () => {
  startScanner();
  showScreen('screen-scanner');
});
document.getElementById('btn-manual').addEventListener('click', () => {
  startScanner();
  showScreen('screen-scanner');
  document.getElementById('scanner-manual-input').focus();
});
document.getElementById('btn-admin').addEventListener('click', () => {
  showScreen('screen-products');
  renderProductList();
});

function updateHomeStats() {
  document.getElementById('stat-products').textContent = products.length;
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('stat-cart').textContent = totalQty;
  document.getElementById('stat-total').textContent = '₺' + totalPrice.toFixed(2);
  const badge = document.getElementById('cart-badge');
  if (totalQty > 0) { badge.textContent = totalQty; badge.style.display = 'flex'; }
  else { badge.style.display = 'none'; }
}
updateHomeStats();

// ===== SCANNER =====
function startScanner() {
  if (html5QrCode) return;
  html5QrCode = new Html5Qrcode('qr-reader');
  const config = {
    fps: 15,
    qrbox: { width: 280, height: 150 },
    formatsToSupport: [
      Html5QrcodeSupportedFormats.EAN_13,
      Html5QrcodeSupportedFormats.EAN_8,
      Html5QrcodeSupportedFormats.UPC_A,
      Html5QrcodeSupportedFormats.UPC_E,
      Html5QrcodeSupportedFormats.CODE_128,
      Html5QrcodeSupportedFormats.CODE_39,
      Html5QrcodeSupportedFormats.CODE_93,
      Html5QrcodeSupportedFormats.ITF,
      Html5QrcodeSupportedFormats.QR_CODE,
    ],
    experimentalFeatures: { useBarCodeDetectorIfSupported: true },
  };
  html5QrCode.start({ facingMode: 'environment' }, config, onScanSuccess)
    .catch(() => { html5QrCode = null; showToast('Kamera erişimi reddedildi. Manuel giriş kullanın.'); });
}

function stopScanner() {
  if (!html5QrCode) return;
  html5QrCode.stop().catch(() => {}).finally(() => { html5QrCode = null; });
}

function onScanSuccess(barcode) {
  if (barcode === currentBarcode) return;
  currentBarcode = barcode;
  setTimeout(() => { currentBarcode = ''; }, 3000);
  document.getElementById('scanner-manual-input').value = '';
  lookupProduct(barcode, 'screen-scanner');
}

// Manual input from scanner screen
document.getElementById('scanner-manual-submit').addEventListener('click', () => {
  const val = document.getElementById('scanner-manual-input').value.trim();
  if (val) lookupProduct(val, 'screen-scanner');
});
document.getElementById('scanner-manual-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('scanner-manual-submit').click();
});

// ===== PRODUCT LOOKUP =====
function lookupProduct(barcode, fromScreen) {
  const product = products.find(p => p.barcode === barcode);
  productBackTarget = fromScreen;
  document.getElementById('not-found-wrap').style.display = 'none';
  document.getElementById('product-detail').style.display = fromScreen ? '' : '';

  if (product) {
    showProductDetail(product);
  } else {
    showNotFound(barcode);
  }
  showScreen('screen-product');
}

function showProductDetail(product) {
  document.getElementById('product-detail').style.display = 'flex';
  document.getElementById('not-found-wrap').style.display = 'none';
  document.getElementById('product-barcode-display').textContent = product.barcode;
  document.getElementById('product-name').textContent = product.name;
  document.getElementById('product-price').textContent = '₺' + Number(product.price).toFixed(2);
  document.getElementById('product-category').textContent = product.category || 'Genel';
  document.getElementById('product-stock').textContent = product.stock != null ? product.stock : '—';
  document.getElementById('qty-val').textContent = '1';
  document.getElementById('btn-add-cart').onclick = () => addToCart(product, parseInt(document.getElementById('qty-val').textContent));
}

function showNotFound(barcode) {
  document.getElementById('product-detail').style.display = 'none';
  document.getElementById('not-found-wrap').style.display = 'flex';
  document.getElementById('not-found-barcode').textContent = 'Barkod: ' + barcode;
  document.getElementById('btn-add-new-product').onclick = () => {
    openModal(null, barcode);
  };
}

// qty buttons
document.getElementById('qty-minus').addEventListener('click', () => {
  const el = document.getElementById('qty-val');
  let v = parseInt(el.textContent);
  if (v > 1) el.textContent = v - 1;
});
document.getElementById('qty-plus').addEventListener('click', () => {
  const el = document.getElementById('qty-val');
  el.textContent = parseInt(el.textContent) + 1;
});

// ===== CART =====
function addToCart(product, qty) {
  const existing = cart.find(i => i.barcode === product.barcode);
  if (existing) existing.qty += qty;
  else cart.push({ barcode: product.barcode, name: product.name, price: Number(product.price), qty });
  saveCart();
  updateHomeStats();
  showToast(product.name + ' sepete eklendi (' + qty + ' adet)');
}

function renderCart() {
  const list = document.getElementById('cart-list');
  const empty = document.getElementById('cart-empty');
  const footer = document.getElementById('cart-footer');
  list.innerHTML = '';

  if (cart.length === 0) {
    empty.style.display = 'flex';
    footer.style.display = 'none';
    return;
  }
  empty.style.display = 'none';
  footer.style.display = 'block';

  cart.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${esc(item.name)}</div>
        <div class="cart-item-barcode">${esc(item.barcode)}</div>
      </div>
      <div class="cart-item-qty">
        <button class="cart-qty-btn" data-action="dec" data-idx="${idx}">−</button>
        <span class="cart-qty-num">${item.qty}</span>
        <button class="cart-qty-btn" data-action="inc" data-idx="${idx}">+</button>
      </div>
      <div class="cart-item-price">₺${(item.price * item.qty).toFixed(2)}</div>
      <button class="cart-item-delete" data-idx="${idx}" title="Kaldır">🗑</button>
    `;
    list.appendChild(div);
  });

  list.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.idx);
      if (btn.dataset.action === 'inc') cart[i].qty++;
      else { cart[i].qty--; if (cart[i].qty <= 0) cart.splice(i, 1); }
      saveCart(); updateHomeStats(); renderCart();
    });
  });
  list.querySelectorAll('.cart-item-delete').forEach(btn => {
    btn.addEventListener('click', () => { cart.splice(parseInt(btn.dataset.idx), 1); saveCart(); updateHomeStats(); renderCart(); });
  });

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cart-item-count').textContent = count + ' adet';
  document.getElementById('cart-subtotal').textContent = '₺' + total.toFixed(2);
  document.getElementById('cart-total-display').textContent = '₺' + total.toFixed(2);
}

document.getElementById('btn-clear-cart').addEventListener('click', () => {
  if (cart.length === 0) return;
  if (confirm('Sepeti temizlemek istediğinize emin misiniz?')) {
    cart = []; saveCart(); updateHomeStats(); renderCart();
  }
});

document.getElementById('btn-checkout').addEventListener('click', () => {
  if (cart.length === 0) return;
  renderReceipt();
  showScreen('screen-receipt');
});

// ===== RECEIPT =====
function renderReceipt() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('tr-TR') + ' ' + now.toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'});
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const receiptNo = 'F' + Date.now().toString().slice(-6);

  let itemsHtml = cart.map(item => `
    <div class="receipt-item">
      <span class="receipt-item-name">${esc(item.name)}</span>
      <span class="receipt-item-qty">${item.qty}x</span>
      <span class="receipt-item-total">₺${(item.price * item.qty).toFixed(2)}</span>
    </div>
  `).join('');

  document.getElementById('receipt-content').innerHTML = `
    <div class="receipt-paper">
      <div class="receipt-header">
        <h2>TEKEL YAPI MARKET</h2>
        <p>${dateStr}</p>
        <p>Fiş No: ${receiptNo}</p>
      </div>
      <hr class="receipt-divider" />
      ${itemsHtml}
      <hr class="receipt-divider" />
      <div class="receipt-total-section">
        <div class="receipt-total-row grand">
          <span>TOPLAM</span>
          <span>₺${total.toFixed(2)}</span>
        </div>
      </div>
      <div class="receipt-footer">
        <p>Teşekkür ederiz!</p>
        <p>İyi günler dileriz.</p>
      </div>
    </div>
  `;
}

document.getElementById('btn-print').addEventListener('click', () => window.print());

document.getElementById('btn-new-sale').addEventListener('click', () => {
  cart = []; saveCart(); updateHomeStats();
  showScreen('screen-home');
  showToast('Yeni satış başlatıldı');
});

// ===== PRODUCT MANAGEMENT =====
function renderProductList(filter = '') {
  const list = document.getElementById('product-list');
  list.innerHTML = '';
  const lc = filter.toLowerCase();
  const filtered = filter ? products.filter(p =>
    p.name.toLowerCase().includes(lc) || p.barcode.includes(lc)
  ) : products;

  if (filtered.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:40px;color:#999">Ürün bulunamadı</div>';
    return;
  }
  filtered.forEach(p => {
    const div = document.createElement('div');
    div.className = 'product-list-item';
    div.innerHTML = `
      <div class="product-list-info">
        <div class="product-list-name">${esc(p.name)}</div>
        <div class="product-list-barcode">${esc(p.barcode)}</div>
      </div>
      <div class="product-list-price">₺${Number(p.price).toFixed(2)}</div>
      <div class="product-list-actions">
        <button class="edit-btn" data-id="${p.id}">Düzenle</button>
        <button class="delete-btn" data-id="${p.id}">Sil</button>
      </div>
    `;
    list.appendChild(div);
  });
  list.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = products.find(x => x.id == btn.dataset.id);
      if (p) openModal(p);
    });
  });
  list.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Bu ürünü silmek istiyor musunuz?')) {
        products = products.filter(x => x.id != btn.dataset.id);
        saveProducts(); updateHomeStats(); renderProductList(document.getElementById('product-search').value);
        showToast('Ürün silindi');
      }
    });
  });
}

document.getElementById('product-search').addEventListener('input', e => {
  renderProductList(e.target.value);
});
document.getElementById('btn-new-product').addEventListener('click', () => openModal(null));

// ===== MODAL =====
function openModal(product, prefillBarcode = '') {
  document.getElementById('modal-title').textContent = product ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle';
  document.getElementById('form-id').value = product ? product.id : '';
  document.getElementById('form-barcode').value = product ? product.barcode : prefillBarcode;
  document.getElementById('form-name').value = product ? product.name : '';
  document.getElementById('form-price').value = product ? product.price : '';
  document.getElementById('form-category').value = product ? (product.category || '') : '';
  document.getElementById('form-stock').value = product ? (product.stock != null ? product.stock : '') : '';
  document.getElementById('modal-product').style.display = 'flex';
}

function closeModal() { document.getElementById('modal-product').style.display = 'none'; }
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-cancel').addEventListener('click', closeModal);
document.getElementById('modal-product').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

document.getElementById('product-form').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('form-id').value;
  const barcode = document.getElementById('form-barcode').value.trim();
  const name = document.getElementById('form-name').value.trim();
  const price = parseFloat(document.getElementById('form-price').value);
  const category = document.getElementById('form-category').value.trim();
  const stockVal = document.getElementById('form-stock').value;
  const stock = stockVal !== '' ? parseInt(stockVal) : null;

  if (!barcode || !name || isNaN(price)) { showToast('Lütfen zorunlu alanları doldurun'); return; }

  if (id) {
    const p = products.find(x => x.id == id);
    if (p) { p.barcode = barcode; p.name = name; p.price = price; p.category = category; p.stock = stock; }
  } else {
    // check duplicate barcode
    if (products.find(p => p.barcode === barcode)) { showToast('Bu barkod zaten kayıtlı'); return; }
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    products.push({ id: newId, barcode, name, price, category, stock });
  }
  saveProducts(); updateHomeStats();
  renderProductList(document.getElementById('product-search').value);
  closeModal();
  showToast(id ? 'Ürün güncellendi' : 'Ürün eklendi');

  // if we came from not-found, show product now
  if (!id && document.getElementById('screen-product').classList.contains('active')) {
    const newProd = products.find(p => p.barcode === barcode);
    if (newProd) showProductDetail(newProd);
    document.getElementById('not-found-wrap').style.display = 'none';
    document.getElementById('product-detail').style.display = 'flex';
  }
});

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ===== HELPERS =====
function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// init
showScreen('screen-home');
