/* PERSONALIZAÇÃO RÁPIDA:
   1) Troque o número abaixo pelo WhatsApp da hamburgueria, com DDI + DDD, somente números.
   2) Atualize Instagram, endereço, horários, produtos e preços no conteúdo das páginas.
*/
const WHATSAPP_NUMBER = "55DDDNUMEROAQUI";
const INSTAGRAM_URL = "https://instagram.com/milyumburguer";

const products = [
  {id:1,name:"Yum Clássico",category:"hamburgueres",tag:"O queridinho",description:"Pão macio, hambúrguer artesanal, queijo derretido, alface, tomate e molho da casa.",price:24.90,image:"images/cardapio/yum-classico.webp"},
  {id:2,name:"Yum Bacon",category:"hamburgueres",tag:"Mais pedido",description:"Hambúrguer artesanal, queijo, bacon crocante e molho especial no pão brioche.",price:29.90,image:"images/cardapio/yum-bacon.webp"},
  {id:3,name:"Yum Duplo",category:"hamburgueres",tag:"Para quem tem fome",description:"Dois hambúrgueres, dobro de queijo e muito sabor em cada mordida.",price:34.90,image:"images/cardapio/yum-duplo.webp"},
  {id:4,name:"Yum Frango",category:"hamburgueres",tag:"Leve e saboroso",description:"Frango crocante, queijo, salada fresquinha e molho especial.",price:26.90,image:"images/cardapio/yum-frango.webp"},
  {id:5,name:"Batata Crocante",category:"acompanhamentos",tag:"Acompanhamento",description:"Porção de batatas douradas e crocantes para dividir — ou não!",price:14.90,image:"images/cardapio/batata-frita.webp"},
  {id:6,name:"Onion Rings",category:"acompanhamentos",tag:"Crocância extra",description:"Anéis de cebola empanados, sequinhos e cheios de sabor.",price:16.90,image:"images/cardapio/onion-rings.webp"},
  {id:7,name:"Refrigerante",category:"bebidas",tag:"Geladinho",description:"Lata 350 ml. Consulte os sabores disponíveis.",price:6.00,image:"images/cardapio/refrigerante.webp"},
  {id:8,name:"Milk-shake",category:"bebidas",tag:"Doce refrescância",description:"Milk-shake cremoso. Consulte os sabores disponíveis.",price:16.90,image:"images/cardapio/milkshake.webp"},
  {id:9,name:"Brownie",category:"sobremesas",tag:"Para fechar bem",description:"Brownie macio e chocolatudo para completar seu momento.",price:12.90,image:"images/cardapio/brownie.webp"}
];

const money = v => v.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});

/* ---------- pedido ---------- */
/* O pedido fica salvo no navegador para sobreviver à troca de páginas. */
const CART_KEY = "milyum-cart";

let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return saved
      .map(item => {
        const product = products.find(p => p.id === item.id);
        return product ? {...product, qty: Math.max(1, Number(item.qty) || 1)} : null;
      })
      .filter(Boolean);
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart.map(item => ({id: item.id, qty: item.qty}))));
  } catch (error) {
    /* modo privado ou armazenamento bloqueado: o pedido segue só na memória */
  }
}

/* ---------- cardápio ---------- */
const productsEl = document.getElementById("products");

function renderProducts(filter = "todos") {
  if (!productsEl) return;
  productsEl.innerHTML = "";
  products
    .filter(p => filter === "todos" || p.category === filter)
    .forEach(p => {
      const el = document.createElement("article");
      el.className = "product";
      el.innerHTML = `<div class="product-art"><img src="${p.image}" alt="${p.name}" width="960" height="720"></div><div class="product-content"><div class="product-tag">${p.tag}</div><h3>${p.name}</h3><p>${p.description}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add" aria-label="Adicionar ${p.name}" data-add="${p.id}">+</button></div></div>`;
      productsEl.appendChild(el);
    });
}

function toast() {
  const t = document.getElementById("toast");
  if (!t) return;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) {
    item.qty++;
  } else {
    const product = products.find(x => x.id === id);
    if (!product) return;
    cart.push({...product, qty: 1});
  }
  renderCart();
  toast();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

  const countEl = document.getElementById("cartCount");
  if (countEl) countEl.textContent = count;

  const totalEl = document.getElementById("cartTotal");
  if (totalEl) totalEl.textContent = money(total);

  const box = document.getElementById("cartItems");
  if (!box) return;

  if (!cart.length) {
    box.innerHTML = '<div class="empty">Seu carrinho está vazio.</div>';
  } else {
    box.innerHTML = cart
      .map(item => `<div class="cart-line"><div><strong>${item.name}</strong><small>${money(item.price)} cada</small></div><div class="qty"><button data-minus="${item.id}" aria-label="Remover um ${item.name}">−</button><b>${item.qty}</b><button data-plus="${item.id}" aria-label="Adicionar um ${item.name}">+</button></div></div>`)
      .join("");
  }
  saveCart();
}

if (productsEl) {
  productsEl.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(Number(button.dataset.add));
  });
}

const cartItemsEl = document.getElementById("cartItems");
if (cartItemsEl) {
  cartItemsEl.addEventListener("click", event => {
    const plus = event.target.closest("[data-plus]");
    const minus = event.target.closest("[data-minus]");
    if (plus) {
      const item = cart.find(i => i.id === Number(plus.dataset.plus));
      if (item) item.qty++;
    }
    if (minus) {
      const id = Number(minus.dataset.minus);
      const item = cart.find(i => i.id === id);
      if (item) item.qty--;
      if (item && item.qty <= 0) cart = cart.filter(i => i.id !== id);
    }
    renderCart();
  });
}

const filtersEl = document.getElementById("filters");
if (filtersEl) {
  filtersEl.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    document.querySelectorAll(".filter").forEach(x => x.classList.remove("active"));
    button.classList.add("active");
    renderProducts(button.dataset.filter);
  });
}

/* ---------- carrinho lateral ---------- */
const panel = document.getElementById("cartPanel");
const cartOpen = document.getElementById("cartOpen");
const cartClose = document.getElementById("cartClose");

if (cartOpen && panel) {
  cartOpen.onclick = () => panel.classList.toggle("open");
}
if (cartClose && panel) {
  cartClose.onclick = () => panel.classList.remove("open");
}

const checkout = document.getElementById("checkout");
if (checkout) {
  checkout.onclick = () => {
    if (!cart.length) {
      alert("Adicione pelo menos um produto ao pedido.");
      return;
    }
    if (!/^55\d{10,11}$/.test(WHATSAPP_NUMBER)) {
      alert("Para ativar os pedidos, configure WHATSAPP_NUMBER no arquivo assets/script.js com DDI + DDD + número.");
      return;
    }
    const lines = cart.map(x => `${x.qty}x ${x.name} — ${money(x.qty * x.price)}`).join("\n");
    const total = cart.reduce((sum, x) => sum + x.qty * x.price, 0);
    const msg = `Olá, Mil Yum Burguer! Gostaria de fazer este pedido:\n\n${lines}\n\nTotal: ${money(total)}\n\nComo podemos combinar a entrega ou retirada?`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
  };
}

/* ---------- páginas ---------- */
const instaLink = document.getElementById("instaLink");
if (instaLink) instaLink.href = INSTAGRAM_URL;

const whatsLink = document.getElementById("whatsLink");
if (whatsLink && /^55\d{10,11}$/.test(WHATSAPP_NUMBER)) {
  whatsLink.href = `https://wa.me/${WHATSAPP_NUMBER}`;
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

const menuToggle = document.getElementById("menuToggle");
const navlinks = document.getElementById("navlinks");
if (menuToggle && navlinks) {
  menuToggle.onclick = () => navlinks.classList.toggle("open");
  document.querySelectorAll(".navlinks a").forEach(link => {
    link.addEventListener("click", () => navlinks.classList.remove("open"));
  });
}

renderProducts();
renderCart();
