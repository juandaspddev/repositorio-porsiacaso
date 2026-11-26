// ===== FASHOTF - PRODUCTS & RESTAURANTS (API + LOCAL FALLBACK) =====

const API_BASE_URL = 'http://localhost:8080';
// Cambia a true cuando tengas listos /api/productos y /api/restaurantes en Spring Boot
const USE_BACKEND_API = false;

const ENDPOINTS = {
  productos: `${API_BASE_URL}/api/productos`,
  restaurantes: `${API_BASE_URL}/api/restaurantes`
};

const FALLBACK_PRODUCTS = [
  { id: 1, name: 'Doble Bacon Burger', price: 14500, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80', cat: 'burger', rating: 4.8, rest: 'Burger Palace', badge: 'TOP SELLER' },
  { id: 2, name: 'Pizza Napolitana', price: 16000, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80', cat: 'pizza', rating: 4.9, rest: 'Pizza Roma', badge: 'Popular' },
  { id: 3, name: 'Bowl de Salmón', price: 18900, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', cat: 'saludable', rating: 4.7, rest: 'Fresh Bowl', badge: 'Saludable' },
  { id: 4, name: 'Sushi Maki Roll x12', price: 22000, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80', cat: 'sushi', rating: 4.9, rest: 'Tokyo House', badge: 'Nuevo' },
  { id: 5, name: 'Pollo BBQ Crujiente', price: 12500, image: 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=600&q=80', cat: 'pollo', rating: 4.6, rest: 'Chicken Bros', badge: null },
  { id: 6, name: 'Cheesecake Oreo', price: 8900, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80', cat: 'postres', rating: 5.0, rest: 'Sweet Corner', badge: '5.0' },
  { id: 7, name: 'Frappé Caramelo', price: 6500, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80', cat: 'bebidas', rating: 4.5, rest: 'Café Urbano', badge: null },
  { id: 8, name: 'Smash Burger Especial', price: 15900, image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80', cat: 'burger', rating: 4.7, rest: 'Smash House', badge: 'Oferta' }
];

const FALLBACK_RESTAURANTS = [
  { name: 'Burger Palace', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80', rating: 4.8, time: '15-25 min', delivery: 'Gratis', tags: ['Burgers', 'American'] },
  { name: 'Pizza Roma', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80', rating: 4.9, time: '20-30 min', delivery: 'COP $2.000', tags: ['Pizza', 'Italiana'] },
  { name: 'Tokyo House', image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=600&q=80', rating: 4.9, time: '25-35 min', delivery: 'Gratis', tags: ['Sushi', 'Japonesa'] },
  { name: 'Fresh Bowl', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80', rating: 4.7, time: '15-20 min', delivery: 'COP $1.500', tags: ['Saludable', 'Vegano'] },
  { name: 'Chicken Bros', image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80', rating: 4.6, time: '18-28 min', delivery: 'Gratis', tags: ['Pollo', 'Fast Food'] },
  { name: 'Sweet Corner', image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80', rating: 5.0, time: '10-15 min', delivery: 'COP $1.000', tags: ['Postres', 'Café'] }
];

let PRODUCTS = [...FALLBACK_PRODUCTS];
let RESTAURANTS = [...FALLBACK_RESTAURANTS];

function normalizeCategory(rawCat) {
  const val = String(rawCat || 'todos').toLowerCase().trim();
  if (val.includes('burg')) return 'burger';
  if (val.includes('pizz')) return 'pizza';
  if (val.includes('sush') || val.includes('fish')) return 'sushi';
  if (val.includes('poll') || val.includes('chick')) return 'pollo';
  if (val.includes('salud') || val.includes('bowl') || val.includes('vegano')) return 'saludable';
  if (val.includes('bebid') || val.includes('caf') || val.includes('frapp')) return 'bebidas';
  if (val.includes('postr') || val.includes('cake') || val.includes('dulc')) return 'postres';
  return val || 'todos';
}

function normalizeProduct(item, index = 0) {
  const fallback = FALLBACK_PRODUCTS[index % FALLBACK_PRODUCTS.length];
  return {
    id: item.id ?? item.idProducto ?? item.id_producto ?? (index + 1),
    name: item.name ?? item.nombre ?? fallback.name,
    price: Number(item.price ?? item.precio ?? fallback.price),
    image: item.image ?? item.imagen ?? item.urlImagen ?? fallback.image,
    cat: normalizeCategory(item.cat ?? item.categoria ?? item.tipoCategoria ?? fallback.cat),
    rating: Number(item.rating ?? item.calificacion ?? fallback.rating),
    rest: item.rest ?? item.restaurante?.nombre ?? item.nombreRestaurante ?? fallback.rest,
    badge: item.badge ?? (item.disponible === false ? 'Agotado' : fallback.badge)
  };
}

function normalizeRestaurant(item, index = 0) {
  const fallback = FALLBACK_RESTAURANTS[index % FALLBACK_RESTAURANTS.length];
  const rawTags = item.tags ?? item.etiquetas ?? item.especialidades;
  let tags = fallback.tags;
  if (Array.isArray(rawTags) && rawTags.length) {
    tags = rawTags;
  } else if (typeof rawTags === 'string' && rawTags.trim()) {
    tags = rawTags.split(',').map(t => t.trim()).filter(Boolean);
  }

  const rawDelivery = item.delivery ?? item.costoEnvio ?? item.domicilio;
  let delivery = fallback.delivery;
  if (typeof rawDelivery === 'number') {
    delivery = rawDelivery === 0 ? 'Gratis' : formatCOP(rawDelivery);
  } else if (typeof rawDelivery === 'string' && rawDelivery.trim()) {
    delivery = rawDelivery;
  }

  return {
    name: item.name ?? item.nombre ?? fallback.name,
    image: item.image ?? item.imagen ?? item.urlImagen ?? fallback.image,
    rating: Number(item.rating ?? item.calificacion ?? fallback.rating),
    time: item.time ?? item.tiempoEntrega ?? item.tiempoEstimado ?? fallback.time,
    delivery,
    tags
  };
}

async function loadProductsFromApi() {
  if (!USE_BACKEND_API) {
    PRODUCTS = [...FALLBACK_PRODUCTS];
    return;
  }
  try {
    const res = await fetch(ENDPOINTS.productos);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.content || data.data || []);
    if (list.length > 0) {
      PRODUCTS = list.map((item, idx) => normalizeProduct(item, idx));
    }
  } catch (_) {
    PRODUCTS = [...FALLBACK_PRODUCTS];
  }
}

async function loadRestaurantsFromApi() {
  if (!USE_BACKEND_API) {
    RESTAURANTS = [...FALLBACK_RESTAURANTS];
    return;
  }
  try {
    const res = await fetch(ENDPOINTS.restaurantes);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.content || data.data || []);
    if (list.length > 0) {
      RESTAURANTS = list.map((item, idx) => normalizeRestaurant(item, idx));
    }
  } catch (_) {
    RESTAURANTS = [...FALLBACK_RESTAURANTS];
  }
}

function getMenuUrl() {
  return '/menu';
}

function escapeJsString(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

function buildProductCardHtml(p, showDeliveryTime = true) {
  const safeName = escapeJsString(p.name);
  const safeImage = escapeJsString(p.image);
  const metaText = showDeliveryTime
    ? `<i class="fa-solid fa-star"></i> ${p.rating} · 20-30 min`
    : `<i class="fa-solid fa-star"></i> ${p.rating}`;

  return `
    <div class="product-card" onclick="addToCart({id:${p.id}, name:'${safeName}', price:${p.price}, image:'${safeImage}'})">
      <div class="product-img">
        ${p.badge ? `<div class="product-badge"><i class="fa-solid fa-bolt"></i> ${p.badge}</div>` : ''}
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-rest"><i class="fa-solid fa-store"></i> ${p.rest}</div>
        <div class="product-footer">
          <div>
            <div class="product-price">${formatCOP(p.price)}</div>
            <div class="product-rating">${metaText}</div>
          </div>
          <button class="btn-add" onclick="event.stopPropagation(); addToCart({id:${p.id}, name:'${safeName}', price:${p.price}, image:'${safeImage}'})"><i class="fa-solid fa-plus"></i></button>
        </div>
      </div>
    </div>
  `;
}

function renderProducts(filter = 'todos') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const filtered = filter === 'todos' ? PRODUCTS : PRODUCTS.filter(p => p.cat === filter);
  grid.innerHTML = filtered.map(p => buildProductCardHtml(p, true)).join('');
}

function renderRestaurants() {
  const grid = document.getElementById('restGrid');
  if (!grid) return;
  const menuUrl = getMenuUrl();
  grid.innerHTML = RESTAURANTS.map(r => `
    <div class="rest-card" onclick="window.location.href='${menuUrl}'">
      <div class="rest-img"><img src="${r.image}" alt="${r.name}" loading="lazy" /></div>
      <div class="rest-body">
        <div class="rest-name">${r.name}</div>
        <div class="rest-meta">
          <span><i class="fa-solid fa-star"></i> ${r.rating}</span>
          <span><i class="fa-solid fa-clock"></i> ${r.time}</span>
          <span><i class="fa-solid fa-truck"></i> ${r.delivery}</span>
        </div>
        <div class="rest-tags">${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  renderProducts();
  renderRestaurants();

  await Promise.all([loadProductsFromApi(), loadRestaurantsFromApi()]);

  renderProducts();
  renderRestaurants();
  if (typeof renderMenuGrid === 'function' && document.getElementById('menuGrid')) {
    renderMenuGrid();
  }
});