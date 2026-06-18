// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  if (scrollY > 80) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  if (backToTop) {
    if (scrollY > 400) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
  }
});

// ===== MOBILE MENU TOGGLE =====
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  const hamburger = document.getElementById('hamburger');
  navLinks.classList.toggle('show');
  hamburger.classList.toggle('active');
  document.body.style.overflow = navLinks.classList.contains('show') ? 'hidden' : '';
}

document.getElementById('navLinks').addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    document.getElementById('navLinks').classList.remove('show');
    document.getElementById('hamburger').classList.remove('active');
    document.body.style.overflow = '';
  }
});

// ===== BACK TO TOP =====
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== FILTER SIDEBAR TOGGLE (mobile) =====
function toggleFilter() {
  const sidebar = document.getElementById('filterSidebar');
  if (sidebar) {
    sidebar.classList.toggle('open');
    document.body.style.overflow = sidebar.classList.contains('open') ? 'hidden' : '';
  }
}

// ===== CART SYSTEM =====
let cart = [];

function getCartIcon() {
  return document.querySelector('.icon-link[aria-label="Cart"], .icon-link .fa-shopping-cart');
}

function updateCartBadge() {
  const badge = document.querySelector('.cart-count');
  if (!badge) return;
  const total = cart.reduce((s, i) => s + i.qty, 0);
  badge.textContent = total;
  if (total > 0) {
    badge.style.animation = 'badgePop 0.4s ease';
    setTimeout(() => badge.style.animation = '', 400);
  }
}

function launchCartParticle(btn) {
  const cartIcon = document.querySelector('.cart-count');
  if (!cartIcon || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = btn.getBoundingClientRect();
  const end = cartIcon.getBoundingClientRect();
  const particle = document.createElement('span');
  particle.className = 'fly-to-cart';
  particle.style.left = `${start.left + start.width / 2}px`;
  particle.style.top = `${start.top + start.height / 2}px`;
  particle.style.setProperty('--fly-x', `${end.left - start.left}px`);
  particle.style.setProperty('--fly-y', `${end.top - start.top}px`);
  document.body.appendChild(particle);
  particle.addEventListener('animationend', () => particle.remove(), { once: true });
}

function addToCart(btn) {
  const card = btn.closest('.product-card');
  if (!card) return;
  const name = card.querySelector('h3')?.textContent || 'Product';
  const priceText = card.querySelector('.product-price')?.textContent || '$0';
  const price = parseFloat(priceText.replace('$', ''));
  const weight = card.querySelector('.product-weight')?.textContent || '';
  const badge = card.querySelector('.product-badge')?.textContent || '';

  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, weight, badge, qty: 1 });
  }

  updateCartBadge();
  renderCartPanel();
  launchCartParticle(btn);

  const original = btn.textContent;
  btn.textContent = 'Added!';
  btn.style.background = '#388e3c';
  btn.style.transform = 'scale(0.92)';
  setTimeout(() => { btn.style.transform = 'scale(1)'; }, 200);
  setTimeout(() => {
    btn.textContent = original;
    btn.style.background = '';
  }, 1200);
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  updateCartBadge();
  renderCartPanel();
}

function updateQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
  updateCartBadge();
  renderCartPanel();
}

function renderCartPanel() {
  const list = document.querySelector('.cart-items');
  const count = document.querySelector('.cart-count-label');
  const subtotal = document.querySelector('.cart-subtotal-val');
  if (!list) return;

  if (!cart.length) {
    list.innerHTML = '<div class="cart-empty"><i class="fas fa-shopping-bag"></i><p>Your cart is empty</p></div>';
    if (count) count.textContent = '0';
    if (subtotal) subtotal.textContent = '$0.00';
    return;
  }

  list.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img"><i class="fas fa-leaf"></i></div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-meta">${item.weight} &middot; $${item.price.toFixed(2)}</div>
        <div class="cart-item-actions">
          <button class="cart-qty-btn" onclick="updateQty('${item.name.replace(/'/g, "\\'")}', -1)"><i class="fas fa-minus"></i></button>
          <span class="cart-qty">${item.qty}</span>
          <button class="cart-qty-btn" onclick="updateQty('${item.name.replace(/'/g, "\\'")}', 1)"><i class="fas fa-plus"></i></button>
          <button class="cart-item-remove" onclick="removeFromCart('${item.name.replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
        </div>
      </div>
      <div class="cart-item-total">$${(item.price * item.qty).toFixed(2)}</div>
    </div>
  `).join('');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (count) count.textContent = cart.reduce((s, i) => s + i.qty, 0);
  if (subtotal) subtotal.textContent = `$${total.toFixed(2)}`;
}

function toggleCart() {
  const panel = document.querySelector('.cart-panel');
  const overlay = document.querySelector('.cart-overlay');
  if (!panel) return;
  const open = panel.classList.toggle('open');
  if (overlay) overlay.classList.toggle('open');
  document.body.style.overflow = open ? 'hidden' : '';
  renderCartPanel();
}

(function buildCartPanel() {
  if (document.querySelector('.cart-panel')) return;
  const html = `
    <div class="cart-overlay" onclick="toggleCart()"></div>
    <div class="cart-panel">
      <div class="cart-panel-header">
        <h3>Shopping Cart <span class="cart-count-label">0</span></h3>
        <button class="cart-close" onclick="toggleCart()"><i class="fas fa-times"></i></button>
      </div>
      <div class="cart-items">
        <div class="cart-empty"><i class="fas fa-shopping-bag"></i><p>Your cart is empty</p></div>
      </div>
      <div class="cart-panel-footer">
        <div class="cart-subtotal">
          <span>Subtotal</span>
          <span class="cart-subtotal-val">$0.00</span>
        </div>
        <button class="cart-checkout-btn" onclick="toggleCart();window.location.href='404.html'">
          Checkout <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  document.querySelectorAll('.icon-link[aria-label="Cart"]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      toggleCart();
    });
  });
})();

// ===== NEWSLETTER SUBSCRIBE =====
function handleSubscribe(e) {
  e.preventDefault();
  const input = e.target.querySelector('input[type="email"]');
  const email = input.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    alert('Please enter a valid email address (e.g. name@example.com).');
    return;
  }
  const btn = e.target.querySelector('button');
  const original = btn.textContent;
  btn.textContent = 'Subscribed!';
  btn.style.background = '#388e3c';
  btn.style.animation = 'pulse 0.4s ease';

  setTimeout(() => {
    btn.textContent = original;
    btn.style.background = '';
    btn.style.animation = '';
  }, 2000);

  e.target.reset();
}

// ===== AUTH: SHOW/HIDE PASSWORD =====
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  btn.querySelector('i').className = isPassword ? 'fas fa-eye-slash' : 'fas fa-eye';
}

// ===== AUTH: ROLE SELECTOR =====
let loginRole = 'customer';

function switchRole(role) {
  loginRole = role;
  document.querySelectorAll('.role-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.role === role);
  });

  const emailInput = document.getElementById('loginEmail');
  const hint = document.querySelector('.auth-demo');
  if (role === 'admin') {
    emailInput.placeholder = 'admin@stackly.com';
    if (hint) hint.style.display = 'block';
  } else {
    emailInput.placeholder = 'you@example.com';
    if (hint) hint.style.display = 'block';
  }
}

// ===== AUTH: LOGIN =====
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');

  if (!email || !password) {
    showAuthError(e.target, 'Please fill in all fields.');
    return;
  }

  if (password.length < 6) {
    showAuthError(e.target, 'Password must be at least 6 characters.');
    return;
  }

  submitBtn.textContent = 'Signing in...';
  submitBtn.disabled = true;

  setTimeout(() => {
    submitBtn.textContent = 'Sign In';
    submitBtn.disabled = false;
    showAuthSuccess(e.target, 'Welcome back! Redirecting...');

    const role = document.querySelector('.role-tab.active')?.dataset.role || 'customer';
    const existing = JSON.parse(sessionStorage.getItem('stackly_user'));
    const name = existing ? existing.name : email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    sessionStorage.setItem('stackly_user', JSON.stringify({ name, email, role }));
    const redirectUrl = role === 'admin' ? 'admin-dashboard.html' : 'customer-dashboard.html';

    setTimeout(() => { window.location.href = redirectUrl; }, 1200);
  }, 1000);
}

// ===== AUTH: REGISTER =====
function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const errorBox = e.target.querySelector('.auth-error');

  if (!name || !email || !password || !confirm) {
    showAuthError(e.target, 'Please fill in all fields.');
    return;
  }

  if (password.length < 6) {
    showAuthError(e.target, 'Password must be at least 6 characters.');
    return;
  }

  if (password !== confirm) {
    showAuthError(e.target, 'Passwords do not match.');
    return;
  }

  submitBtn.textContent = 'Creating account...';
  submitBtn.disabled = true;

  setTimeout(() => {
    submitBtn.textContent = 'Create Account';
    submitBtn.disabled = false;
    showAuthSuccess(e.target, 'Account created! Redirecting to dashboard...');
    sessionStorage.setItem('stackly_user', JSON.stringify({ name, email, role: 'customer' }));
    setTimeout(() => { window.location.href = 'login.html'; }, 1500);
  }, 1000);
}

// ===== AUTH: SOCIAL LOGIN =====
function handleSocialLogin(provider) {
  const btn = document.activeElement;
  if (btn) {
    btn.textContent = `Connecting...`;
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = provider === 'Google' ? '<i class="fab fa-google"></i> Google' : '<i class="fab fa-facebook"></i> Facebook';
      btn.disabled = false;
      showAuthSuccess(document.querySelector('.auth-form'), `Signed in with ${provider}!`);
      setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    }, 1000);
  }
}

// ===== AUTH: HELPERS =====
function showAuthError(form, msg) {
  let errorBox = form.querySelector('.auth-error');
  if (!errorBox) {
    errorBox = document.createElement('div');
    errorBox.className = 'auth-error';
    errorBox.innerHTML = '<i class="fas fa-exclamation-circle"></i> <span></span>';
    form.insertBefore(errorBox, form.firstChild);
  }
  errorBox.querySelector('span').textContent = msg;
  errorBox.classList.add('show');

  const successBox = form.querySelector('.auth-success');
  if (successBox) successBox.classList.remove('show');
}

function showAuthSuccess(form, msg) {
  let successBox = form.querySelector('.auth-success');
  if (!successBox) {
    successBox = document.createElement('div');
    successBox.className = 'auth-success';
    successBox.innerHTML = '<i class="fas fa-check-circle"></i> <span></span>';
    form.insertBefore(successBox, form.firstChild);
  }
  successBox.querySelector('span').textContent = msg;
  successBox.classList.add('show');

  const errorBox = form.querySelector('.auth-error');
  if (errorBox) errorBox.classList.remove('show');
}

// ===== CONTACT FORM =====
function handleContact(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  const original = btn.innerHTML;
  btn.innerHTML = 'Sent! <i class="fas fa-check"></i>';
  btn.style.background = '#388e3c';

  setTimeout(() => {
    btn.innerHTML = original;
    btn.style.background = '';
  }, 2000);

  e.target.reset();
}

// ===== GLOBAL STAGGERED MOTION =====
function prepareSiteAnimations(root = document) {
  const animatedSelectors = [
    '.category-card', '.product-card', '.feature-card', '.testimonial-card',
    '.category-card-large', '.team-card', '.contact-card', '.dash-stat-card',
    '.dash-product-card', '.dash-address-card', '.dash-payment-card',
    '.dash-table-wrap', '.contact-form', '.filter-sidebar', '.shop-toolbar'
  ];

  root.querySelectorAll(animatedSelectors.join(',')).forEach((el, index) => {
    if (!el.classList.contains('scroll-reveal')) el.classList.add('reveal-pop');
    el.classList.add('is-animated');
    el.style.setProperty('--motion-delay', `${Math.min(index % 8, 7) * 70}ms`);
  });
}

prepareSiteAnimations();

// ===== SCROLL REVEAL (Intersection Observer) =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px',
});

document.querySelectorAll('.scroll-reveal, .reveal-pop').forEach((el) => {
  revealObserver.observe(el);
});

// ===== COUNTER ANIMATION (about page stats) =====
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'));
      if (target && !el.dataset.counted) {
        el.dataset.counted = 'true';
        animateCounter(el, target);
      }
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach((el) => {
  counterObserver.observe(el);
});

function animateCounter(el, target) {
  let current = 0;
  const step = Math.ceil(target / 60);
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current;
  }, 16);
}

// ===== PARALLAX FLOATING ICONS ON MOUSE MOVE =====
const hero = document.querySelector('.hero');
if (hero) {
  hero.addEventListener('mousemove', (e) => {
    const icons = document.querySelectorAll('.floating-icon');
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    icons.forEach((icon, i) => {
      const speed = (i + 1) * 12;
      icon.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  });

  hero.addEventListener('mouseleave', () => {
    const icons = document.querySelectorAll('.floating-icon');
    icons.forEach((icon) => {
      icon.style.transform = '';
      icon.style.transition = 'transform 0.8s ease';
      setTimeout(() => { icon.style.transition = ''; }, 800);
    });
  });
}

// ===== DASHBOARD TAB SWITCHING =====
function switchDashTab(tabId) {
  const wrapper = document.querySelector('.dash-wrapper');
  if (!wrapper) return;

  wrapper.querySelectorAll('.dash-tab').forEach((tab) => tab.classList.remove('active'));
  wrapper.querySelectorAll('.dash-link').forEach((link) => link.classList.remove('active'));

  const targetTab = document.getElementById('tab-' + tabId);
  if (targetTab) targetTab.classList.add('active');

  const targetLink = wrapper.querySelector(`.dash-link[data-tab="${tabId}"]`);
  if (targetLink) targetLink.classList.add('active');

  window.scrollTo({ top: document.querySelector('.dash-wrapper').offsetTop - 80, behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('.dash-link[data-tab]');
  if (link) {
    e.preventDefault();
    switchDashTab(link.dataset.tab);
  }
});

// ===== PRODUCT CARD HOVER (CSS handles this now, but keep for backward compat) =====
function animateCard(el) {
  el.style.transition = 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
  el.style.transform = 'translateY(-12px) scale(1.02)';
  el.style.boxShadow = '0 20px 60px rgba(46, 125, 50, 0.2)';
}

function resetCard(el) {
  el.style.transform = 'translateY(0) scale(1)';
  el.style.boxShadow = '0 8px 32px rgba(46, 125, 50, 0.12)';
}

// ===== SHOP PRODUCT DATA =====
const allProducts = [
  // Page 1
  { name: 'Organic Red Apples', category: 'Fruits', price: 4.99, rating: 120, badge: 'Best Seller', weight: '1 kg' },
  { name: 'Organic Carrots', category: 'Vegetables', price: 2.99, rating: 85, badge: 'Fresh', weight: '500 g' },
  { name: 'Organic Spinach', category: 'Vegetables', price: 3.49, rating: 64, badge: 'Organic', weight: '250 g' },
  { name: 'Pure Organic Honey', category: 'Honey', price: 8.99, rating: 210, badge: 'Sale', weight: '500 ml' },
  { name: 'Organic Broccoli', category: 'Vegetables', price: 3.99, rating: 92, badge: 'Fresh', weight: '500 g' },
  { name: 'Whole Wheat Flour', category: 'Grains', price: 6.49, rating: 45, badge: 'Organic', weight: '2 kg' },
  { name: 'Organic Milk', category: 'Dairy', price: 4.49, rating: 178, badge: 'Best Seller', weight: '1 L' },
  { name: 'Organic Oranges', category: 'Fruits', price: 5.99, rating: 156, badge: 'Sale', weight: '1 kg' },
  { name: 'Organic Tomatoes', category: 'Vegetables', price: 3.99, rating: 134, badge: 'Fresh', weight: '500 g' },
  { name: 'Organic Avocados', category: 'Fruits', price: 4.99, rating: 98, badge: 'Organic', weight: '2 pcs' },
  { name: 'Organic Almond Butter', category: 'Honey', price: 12.99, rating: 73, badge: 'Best Seller', weight: '250 g' },
  { name: 'Organic Green Tea', category: 'Herbs', price: 9.99, rating: 201, badge: 'Sale', weight: '100 bags' },
  // Page 2
  { name: 'Fresh Strawberries', category: 'Fruits', price: 6.99, rating: 167, badge: 'Fresh', weight: '400 g' },
  { name: 'Organic Bananas', category: 'Fruits', price: 2.49, rating: 143, badge: 'Organic', weight: '1 kg' },
  { name: 'Organic Cucumber', category: 'Vegetables', price: 2.49, rating: 76, badge: 'Fresh', weight: '500 g' },
  { name: 'Free-Range Eggs', category : 'Dairy', price: 5.99, rating: 195, badge: 'Best Seller', weight: '12 pcs' },
  { name: 'Organic Quinoa', category: 'Grains', price: 8.99, rating: 88, badge: 'Organic', weight: '500 g' },
  { name: 'Fresh Basil Bunch', category: 'Herbs', price: 2.99, rating: 62, badge: 'Fresh', weight: '50 g' },
  { name: 'Organic Greek Yogurt', category: 'Dairy', price: 5.49, rating: 134, badge: 'Organic', weight: '500 g' },
  { name: 'Mixed Berries Pack', category: 'Fruits', price: 7.99, rating: 189, badge: 'Sale', weight: '300 g' },
  { name: 'Organic Cauliflower', category: 'Vegetables', price: 4.49, rating: 71, badge: 'Organic', weight: '1 pc' },
  { name: 'Brown Rice', category: 'Grains', price: 5.99, rating: 93, badge: 'Organic', weight: '1 kg' },
  { name: 'Organic Cheddar Cheese', category: 'Dairy', price: 7.99, rating: 112, badge: 'Best Seller', weight: '200 g' },
  { name: 'Wildflower Honey', category: 'Honey', price: 11.99, rating: 156, badge: 'Organic', weight: '500 ml' },
  // Page 3
  { name: 'Organic Bell Peppers', category: 'Vegetables', price: 3.99, rating: 87, badge: 'Fresh', weight: '3 pcs' },
  { name: 'Fresh Mint Leaves', category: 'Herbs', price: 2.49, rating: 55, badge: 'Fresh', weight: '50 g' },
  { name: 'Organic Oats', category: 'Grains', price: 4.99, rating: 108, badge: 'Organic', weight: '1 kg' },
  { name: 'Organic Pears', category: 'Fruits', price: 5.49, rating: 91, badge: 'Sale', weight: '1 kg' },
  { name: 'Almond Milk', category: 'Dairy', price: 4.99, rating: 122, badge: 'Organic', weight: '1 L' },
  { name: 'Organic Sweet Potatoes', category: 'Vegetables', price: 3.49, rating: 79, badge: 'Organic', weight: '1 kg' },
  { name: 'Organic Turmeric Root', category: 'Herbs', price: 3.99, rating: 48, badge: 'Organic', weight: '200 g' },
  { name: 'Organic Blueberries', category: 'Fruits', price: 8.49, rating: 176, badge: 'Best Seller', weight: '200 g' },
  { name: 'Organic Pasta', category: 'Grains', price: 3.99, rating: 67, badge: 'Organic', weight: '500 g' },
  { name: 'Strawberry Jam', category: 'Honey', price: 6.99, rating: 84, badge: 'Sale', weight: '300 g' },
  { name: 'Organic Cottage Cheese', category: 'Dairy', price: 4.99, rating: 95, badge: 'Fresh', weight: '400 g' },
  { name: 'Organic Kale', category: 'Vegetables', price: 3.99, rating: 73, badge: 'Organic', weight: '250 g' },
  // Page 4
  { name: 'Organic Pineapple', category: 'Fruits', price: 4.99, rating: 105, badge: 'Sale', weight: '1 pc' },
  { name: 'Organic Onions', category: 'Vegetables', price: 2.29, rating: 61, badge: 'Organic', weight: '1 kg' },
  { name: 'Rolled Oats', category: 'Grains', price: 3.99, rating: 77, badge: 'Organic', weight: '500 g' },
  { name: 'Fresh Rosemary', category: 'Herbs', price: 2.99, rating: 42, badge: 'Fresh', weight: '30 g' },
  { name: 'Organic Butter', category: 'Dairy', price: 5.99, rating: 113, badge: 'Best Seller', weight: '250 g' },
  { name: 'Organic Grapes', category: 'Fruits', price: 6.99, rating: 131, badge: 'Fresh', weight: '500 g' },
  { name: 'Organic Zucchini', category: 'Vegetables', price: 2.99, rating: 58, badge: 'Fresh', weight: '500 g' },
  { name: 'Chia Seeds', category: 'Grains', price: 9.99, rating: 82, badge: 'Organic', weight: '250 g' },
  { name: 'Organic Lemon', category: 'Fruits', price: 1.99, rating: 69, badge: 'Fresh', weight: '5 pcs' },
  { name: 'Organic Garlic', category: 'Herbs', price: 3.49, rating: 90, badge: 'Organic', weight: '200 g' },
  { name: 'Manuka Honey', category: 'Honey', price: 24.99, rating: 145, badge: 'Best Seller', weight: '250 g' },
  { name: 'Organic Eggs Whites', category: 'Dairy', price: 4.49, ranking: 78, badge: 'Fresh', weight: '500 ml' },
];

function getProductImage(name) {
  const map = {
    'Organic Red Apples': 'apples.webp',
    'Organic Carrots': 'carrots.webp',
    'Organic Spinach': 'spinach.webp',
    'Pure Organic Honey': 'honey.webp',
    'Organic Broccoli': 'broccoli.webp',
    'Whole Wheat Flour': 'bread.webp',
    'Organic Milk': 'dairy.webp',
    'Organic Oranges': 'orange.webp',
    'Organic Tomatoes': 'tomatoes.webp',
    'Organic Avocados': 'avacado.webp',
    'Organic Almond Butter': 'almond2.webp',
    'Organic Green Tea': 'greentea1.webp',
    'Fresh Strawberries': 'straberries.webp',
    'Organic Bananas': 'bananas.webp',
    'Organic Cucumber': 'cucumber.webp',
    'Free-Range Eggs': 'eggs1.webp',
    'Organic Quinoa': 'quinoa.webp',
    'Fresh Basil Bunch': 'basil.webp',
    'Organic Greek Yogurt': 'yogurd.webp',
    'Mixed Berries Pack': 'berries.webp',
    'Organic Cauliflower': 'cauliflower.webp',
    'Brown Rice': 'brown rice.jpg',
    'Organic Cheddar Cheese': 'cheese.webp',
    'Wildflower Honey': 'honey.webp',
    'Organic Bell Peppers': 'bellpeppers.webp',
    'Fresh Mint Leaves': 'mint.webp',
    'Organic Oats': 'oats.webp',
    'Organic Pears': 'pears.webp',
    'Almond Milk': 'almond milk.jpg',
    'Organic Sweet Potatoes': 'sweetpotato.webp',
    'Organic Turmeric Root': 'turmeric.webp',
    'Organic Blueberries': 'blueberries.webp',
    'Organic Pasta': 'pasta.webp',
    'Strawberry Jam': 'strawbeeryjam.webp',
    'Organic Cottage Cheese': 'cheese.webp',
    'Organic Kale': 'organickale.webp',
    'Organic Pineapple': 'pineapple.webp',
    'Organic Onions': 'onions.webp',
    'Rolled Oats': 'rolled.webp',
    'Fresh Rosemary': 'rosemary.webp',
    'Organic Butter': 'butter.webp',
    'Organic Grapes': 'grapes.webp',
    'Organic Zucchini': 'zucchini.webp',
    'Chia Seeds': 'chiaseeds.webp',
    'Organic Lemon': 'lemon.webp',
    'Organic Garlic': 'garlic.webp',
    'Manuka Honey': 'honey.webp',
    'Organic Eggs Whites': 'eggwhites.webp',
  };
  return map[name] ? `images/${map[name]}` : '';
}

const PER_PAGE = 12;
let currentPage = 1;

function renderStars(rating) {
  const full = Math.floor(rating / 40);
  const half = rating % 40 >= 20;
  const stars = [];
  for (let i = 0; i < Math.min(full, 5); i++) stars.push('<i class="fas fa-star"></i>');
  if (half && stars.length < 5) stars.push('<i class="fas fa-star-half-alt"></i>');
  while (stars.length < 5) stars.push('<i class="fas fa-star"></i>');
  return stars.join('');
}

function getFilteredProducts() {
  const groups = document.querySelectorAll('.filter-group');
  if (!groups.length) return allProducts.slice();

  const catChecks = groups[0].querySelectorAll('input[type="checkbox"]');
  const allCat = catChecks[0].checked;
  const selectedCats = [];
  catChecks.forEach((cb, i) => { if (i > 0 && cb.checked) selectedCats.push(cb.parentElement.textContent.trim()); });

  const priceRadios = groups[1].querySelectorAll('input[type="radio"]');
  let priceLabel = 'All';
  priceRadios.forEach(r => { if (r.checked) priceLabel = r.parentElement.textContent.trim(); });

  const ratingChecks = groups[2].querySelectorAll('input[type="checkbox"]');
  const selectedRatings = [];
  ratingChecks.forEach(cb => { if (cb.checked) selectedRatings.push(cb.parentElement.textContent.trim()); });

  const query = (document.getElementById('shopSearch')?.value || '').toLowerCase().trim();

  let filtered = allProducts.filter(p => {
    if (!allCat && selectedCats.length && !selectedCats.includes(p.category)) return false;
    if (priceLabel === 'Under $5' && p.price >= 5) return false;
    if (priceLabel === '$5 - $10' && (p.price < 5 || p.price > 10)) return false;
    if (priceLabel === '$10 - $20' && (p.price < 10 || p.price > 20)) return false;
    if (priceLabel === 'Over $20' && p.price <= 20) return false;
    if (selectedRatings.length) {
      const ok = selectedRatings.some(l => (l === '5 Stars' && p.rating >= 100) || (l === '4 Stars & Up' && p.rating >= 80) || (l === '3 Stars & Up' && p.rating >= 60));
      if (!ok) return false;
    }
    if (query && !p.name.toLowerCase().includes(query)) return false;
    return true;
  });

  const sort = document.getElementById('sort')?.value || 'Popularity';
  if (sort === 'Price: Low to High') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'Price: High to Low') filtered.sort((a, b) => b.price - a.price);

  return filtered;
}

function renderShop() {
  const grid = document.querySelector('.shop-grid');
  if (!grid) return;

  const filtered = getFilteredProducts();
  const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * PER_PAGE;
  const pageProducts = filtered.slice(start, start + PER_PAGE);

  grid.innerHTML = pageProducts.map((p, index) => `
    <div class="product-card reveal-pop visible" style="--motion-delay: ${(index % 6) * 60}ms" data-category="${p.category}" data-price="${p.price}" data-rating="${p.rating}" tabindex="0">
      <div class="product-badge">${p.badge}</div>
      <div class="product-img">${getProductImage(p.name) ? `<img src="${getProductImage(p.name)}" alt="${p.name}">` : `<i class="fas fa-leaf icon-fallback"></i>`}</div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="product-rating">${renderStars(p.rating)} (${p.rating})</div>
        <p class="product-weight">${p.weight}</p>
        <p class="product-price">$${p.price.toFixed(2)}</p>
        <button class="btn btn-add" onclick="addToCart(this)">Add to Cart</button>
      </div>
    </div>
  `).join('');

  const count = document.querySelector('.result-count');
  if (count) {
    count.textContent = filtered.length ? `Showing ${start + 1}\u2013${start + pageProducts.length} of ${filtered.length} results` : 'No products found';
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const el = document.getElementById('pagination');
  if (!el) return;
  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    html += `<a href="#" class="page-link${i === currentPage ? ' active' : ''}" data-page="${i}">${i}</a>`;
  }
  if (totalPages > 1) {
    html += `<a href="#" class="page-link next" data-page="${currentPage < totalPages ? currentPage + 1 : totalPages}"><i class="fas fa-chevron-right"></i></a>`;
  }
  el.innerHTML = html;
}

function filterProducts() { currentPage = 1; renderShop(); }

(function initShop() {
  const sidebar = document.querySelector('.filter-sidebar');
  if (!sidebar) return;

  const groups = sidebar.querySelectorAll('.filter-group');
  const catGroup = groups[0];
  const priceGroup = groups[1];
  const ratingGroup = groups[2];

  const catChecks = catGroup.querySelectorAll('input[type="checkbox"]');
  const allCheck = catChecks[0];
  const specChecks = [...catChecks].slice(1);

  allCheck.addEventListener('change', () => {
    specChecks.forEach(cb => cb.checked = false);
    filterProducts();
  });

  specChecks.forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) allCheck.checked = false;
      else if (!specChecks.some(c => c.checked)) allCheck.checked = true;
      filterProducts();
    });
  });

  priceGroup.querySelectorAll('input[type="radio"]').forEach(r => r.addEventListener('change', filterProducts));
  ratingGroup.querySelectorAll('input[type="checkbox"]').forEach(r => r.addEventListener('change', filterProducts));

  const applyBtn = sidebar.querySelector('.filter-apply');
  if (applyBtn) applyBtn.addEventListener('click', filterProducts);

  document.getElementById('shopSearch')?.addEventListener('input', filterProducts);
  document.getElementById('sort')?.addEventListener('change', filterProducts);

  document.getElementById('pagination')?.addEventListener('click', e => {
    const link = e.target.closest('.page-link');
    if (!link) return;
    e.preventDefault();
    const page = parseInt(link.dataset.page);
    if (page && page !== currentPage) {
      currentPage = page;
      renderShop();
      window.scrollTo({ top: document.querySelector('.shop-section').offsetTop - 100, behavior: 'smooth' });
    }
  });

  renderShop();
})();

// ===== PAGE LOAD ANIMATION =====
window.addEventListener('load', () => {
  document.body.style.animation = 'fadeIn 0.6s ease';
});

// ===== CONSOLE WELCOME =====
console.log('%c Stackly ', 'background:#1b5e20;color:#fff;font-size:18px;padding:8px 16px;border-radius:4px;font-weight:bold;');
console.log('%c Fresh organic groceries, delivered with care. ', 'color:#4caf50;font-size:13px;');
