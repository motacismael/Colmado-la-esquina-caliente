/* ========================================
   Colmado La Esquina Caliente — script.js
   San Juan Digital 2025 | Zona Centro
   ======================================== */

(function () {
  'use strict';

  /* --- Product Data --- */
  var PRODUCTS = [
    { id: 1, name: 'Arroz La Garza 5lb', category: 'ABARROTES', desc: 'Grano largo premium.', price: 285, image: 'images/arroz-la-garza.webp' },
    { id: 2, name: 'Habichuelas Rojas 1lb', category: 'ABARROTES', desc: 'Selección de primera.', price: 95, image: 'images/habichuelas-rojas.webp' },
    { id: 3, name: 'Aceite de Soya 1L', category: 'ABARROTES', desc: 'Para cocinar y freír.', price: 175, image: 'images/aceite-soya.webp' },
    { id: 4, name: 'Salami Induveca', category: 'EMBUTIDOS', desc: 'El favorito dominicano.', price: 65, image: 'images/salami-induveca.webp' },
    { id: 5, name: 'Jugo Barceló 1L', category: 'BEBIDAS', desc: 'Sabor naranja natural.', price: 85, image: 'images/jugo-barcelo.webp' },
    { id: 6, name: 'Agua Crystal 1gal', category: 'BEBIDAS', desc: 'Pura y cristalina.', price: 75, image: 'images/agua-crystal.webp' }
  ];

  var WHATSAPP_NUMBER = '18095550121';
  var cart = [];

  /* --- DOM refs --- */
  var dom = {};

  function cacheDom() {
    dom.productsGrid = document.getElementById('products-grid');
    dom.cartBadge = document.getElementById('cart-badge');
    dom.fabCart = document.getElementById('fab-cart');
    dom.fabBadge = document.getElementById('fab-badge');
    dom.cartToggle = document.getElementById('cart-toggle');
    dom.drawerOverlay = document.getElementById('drawer-overlay');
    dom.drawer = document.getElementById('cart-drawer');
    dom.drawerClose = document.getElementById('drawer-close');
    dom.drawerBody = document.getElementById('drawer-body');
    dom.drawerFooter = document.getElementById('drawer-footer');
    dom.drawerSubtotal = document.getElementById('drawer-subtotal');
    dom.drawerTotal = document.getElementById('drawer-total');
    dom.drawerOrderBtn = document.getElementById('drawer-order-btn');
    dom.ctaOrderBtn = document.getElementById('cta-order-btn');
    dom.menuToggle = document.getElementById('menu-toggle');
    dom.mobileNav = document.getElementById('mobile-nav');
    dom.menuIconOpen = document.getElementById('menu-icon-open');
    dom.menuIconClose = document.getElementById('menu-icon-close');
  }

  /* --- Render Products --- */
  function renderProducts() {
    var html = '';
    PRODUCTS.forEach(function (p) {
      html +=
        '<div class="product-card">' +
          '<div class="product-card__img">' +
            '<img src="' + p.image + '" alt="' + p.name + '" loading="lazy">' +
          '</div>' +
          '<div class="product-card__body">' +
            '<span class="product-card__category">' + p.category + '</span>' +
            '<h3 class="product-card__name">' + p.name + '</h3>' +
            '<p class="product-card__desc">' + p.desc + '</p>' +
            '<div class="product-card__footer">' +
              '<span class="product-card__price">RD$' + p.price + '</span>' +
              '<button class="product-card__add" data-id="' + p.id + '" aria-label="Agregar ' + p.name + ' al carrito">' +
                '<i data-lucide="plus"></i>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
    dom.productsGrid.innerHTML = html;
    lucide.createIcons({ nodes: dom.productsGrid.querySelectorAll('[data-lucide]') });

    dom.productsGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.product-card__add');
      if (!btn) return;
      var id = parseInt(btn.getAttribute('data-id'), 10);
      var product = PRODUCTS.find(function (p) { return p.id === id; });
      if (product) addToCart(product);
    });
  }

  /* --- Cart Logic --- */
  function addToCart(product) {
    var existing = cart.find(function (item) { return item.id === product.id; });
    if (existing) {
      existing.quantity++;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, category: product.category, quantity: 1 });
    }
    updateCartUI();
    openDrawer();
  }

  function updateQuantity(productId, delta) {
    var item = cart.find(function (i) { return i.id === productId; });
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    updateCartUI();
    renderDrawerItems();
  }

  function removeFromCart(productId) {
    cart = cart.filter(function (i) { return i.id !== productId; });
    updateCartUI();
    renderDrawerItems();
    if (cart.length === 0) updateDrawerFooter();
  }

  function getTotal() {
    return cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
  }

  function getCount() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function updateCartUI() {
    var count = getCount();

    dom.cartBadge.textContent = count;
    dom.cartBadge.hidden = count === 0;

    dom.fabBadge.textContent = count;
    dom.fabCart.hidden = count === 0;

    updateDrawerFooter();
  }

  function updateDrawerFooter() {
    var total = getTotal();
    if (cart.length === 0) {
      dom.drawerFooter.hidden = true;
      return;
    }
    dom.drawerFooter.hidden = false;
    dom.drawerSubtotal.textContent = 'RD$' + total;
    dom.drawerTotal.textContent = 'RD$' + total;
  }

  /* --- Drawer --- */
  function renderDrawerItems() {
    if (cart.length === 0) {
      dom.drawerBody.innerHTML =
        '<div class="drawer__empty">' +
          '<div class="drawer__empty-icon"><i data-lucide="shopping-cart"></i></div>' +
          '<p class="drawer__empty-title">Tu carrito está vacío</p>' +
          '<p class="drawer__empty-text">Parece que aún no has agregado nada.</p>' +
        '</div>';
      lucide.createIcons({ nodes: dom.drawerBody.querySelectorAll('[data-lucide]') });
      return;
    }

    var html = '';
    cart.forEach(function (item) {
      html +=
        '<div class="cart-item">' +
          '<div class="cart-item__img"><img src="' + item.image + '" alt="' + item.name + '"></div>' +
          '<div class="cart-item__info">' +
            '<p class="cart-item__name">' + item.name + '</p>' +
            '<p class="cart-item__price">RD$' + item.price + ' c/u</p>' +
            '<div class="cart-item__controls">' +
              '<button class="cart-item__qty-btn" data-action="minus" data-id="' + item.id + '" aria-label="Reducir cantidad">−</button>' +
              '<span class="cart-item__qty">' + item.quantity + '</span>' +
              '<button class="cart-item__qty-btn" data-action="plus" data-id="' + item.id + '" aria-label="Aumentar cantidad">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item__right">' +
            '<span class="cart-item__subtotal">RD$' + (item.price * item.quantity) + '</span>' +
            '<button class="cart-item__remove" data-action="remove" data-id="' + item.id + '">Eliminar</button>' +
          '</div>' +
        '</div>';
    });
    dom.drawerBody.innerHTML = html;
  }

  function handleDrawerBodyClick(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var id = parseInt(btn.getAttribute('data-id'), 10);
    if (action === 'plus') updateQuantity(id, 1);
    else if (action === 'minus') updateQuantity(id, -1);
    else if (action === 'remove') removeFromCart(id);
  }

  function openDrawer() {
    renderDrawerItems();
    dom.drawer.hidden = false;
    dom.drawerOverlay.hidden = false;
    requestAnimationFrame(function () {
      dom.drawer.classList.add('open');
      dom.drawerOverlay.classList.add('active');
    });
    document.body.classList.add('no-scroll');
    dom.drawerClose.focus();
  }

  function closeDrawer() {
    dom.drawer.classList.remove('open');
    dom.drawerOverlay.classList.remove('active');
    document.body.classList.remove('no-scroll');
    setTimeout(function () {
      dom.drawer.hidden = true;
      dom.drawerOverlay.hidden = true;
    }, 300);
    dom.cartToggle.focus();
  }

  /* --- WhatsApp --- */
  function buildWhatsAppMessage() {
    var msg = '\u{1F6D2} *Pedido — Colmado La Esquina Caliente*\n\n';
    cart.forEach(function (item) {
      var sub = item.price * item.quantity;
      msg += item.quantity + 'x ' + item.name + ' — RD$' + item.price + ' = RD$' + sub + '\n';
    });
    msg += '\n*Total estimado: RD$' + getTotal() + '*\n';
    msg += '\nMétodo de pago: Efectivo';
    return encodeURIComponent(msg);
  }

  function sendToWhatsApp() {
    if (cart.length === 0) return;
    var msg = buildWhatsAppMessage();
    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + msg, '_blank');
  }

  /* --- CTA Order Button --- */
  function handleCtaOrder() {
    if (cart.length > 0) {
      openDrawer();
    } else {
      var section = document.getElementById('productos');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* --- Mobile Menu --- */
  function toggleMobileMenu() {
    var isOpen = dom.mobileNav.hidden === false;
    dom.mobileNav.hidden = !dom.mobileNav.hidden;
    dom.menuToggle.setAttribute('aria-expanded', String(!isOpen));
    dom.menuIconOpen.hidden = !isOpen;
    dom.menuIconClose.hidden = isOpen;
    lucide.createIcons({ nodes: dom.menuToggle.querySelectorAll('[data-lucide]') });
  }

  function closeMobileMenu() {
    dom.mobileNav.hidden = true;
    dom.menuToggle.setAttribute('aria-expanded', 'false');
    dom.menuIconOpen.hidden = false;
    dom.menuIconClose.hidden = true;
    lucide.createIcons({ nodes: dom.menuToggle.querySelectorAll('[data-lucide]') });
  }

  /* --- Smooth Scroll --- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (href === '#') return;
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
          closeMobileMenu();
        }
      });
    });
  }

  /* --- Keyboard --- */
  /* --- Sticky Header on Scroll --- */
  function initStickyHeader() {
    var header = document.getElementById('header');
    if (!header) return;
    function onScroll() {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // estado inicial
  }

  function initKeyboard() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!dom.drawer.hidden) closeDrawer();
        if (!dom.mobileNav.hidden) closeMobileMenu();
      }
    });
  }

  /* --- Init --- */
  document.addEventListener('DOMContentLoaded', function () {
    lucide.createIcons();
    cacheDom();
    renderProducts();
    initSmoothScroll();
    initKeyboard();
    initStickyHeader();

    dom.cartToggle.addEventListener('click', function () {
      openDrawer();
    });
    dom.fabCart.addEventListener('click', function () {
      openDrawer();
    });
    dom.drawerClose.addEventListener('click', closeDrawer);
    dom.drawerOverlay.addEventListener('click', closeDrawer);
    dom.drawerOrderBtn.addEventListener('click', sendToWhatsApp);
    dom.ctaOrderBtn.addEventListener('click', handleCtaOrder);
    dom.menuToggle.addEventListener('click', toggleMobileMenu);
    dom.drawerBody.addEventListener('click', handleDrawerBodyClick);
  });

})();
