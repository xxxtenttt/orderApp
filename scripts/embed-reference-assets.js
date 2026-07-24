const fs = require('fs');
const path = require('path');

const visualPath = 'C:/Users/liu/.codex/visualizations/2026/07/24/019f92c4-f053-7d11-9a3a-32992d28dc95/chi-huo-prototype.html';
const assetDirectory = 'D:/programs/orderApp/assets/reference-hd';

function dataUri(fileName) {
  const bytes = fs.readFileSync(path.join(assetDirectory, fileName));
  return `data:image/webp;base64,${bytes.toString('base64')}`;
}

let html = fs.readFileSync(visualPath, 'utf8');
const navMarkup = `
    <nav class="chi-tabbar" aria-label="底部导航">
      <button type="button" class="btn btn-ghost chi-tab" data-page="menu">
        <img class="chi-nav-icon" src="${dataUri('nav-ordering.webp')}" alt="" aria-hidden="true"><span>点餐</span>
      </button>
      <button type="button" class="btn btn-ghost chi-tab" data-page="favorites">
        <img class="chi-nav-icon" src="${dataUri('nav-favorites.webp')}" alt="" aria-hidden="true"><span>收藏</span>
      </button>
      <button type="button" class="btn btn-primary chi-tab chi-center-tab" data-page="cart" aria-label="打开购物车">
        <svg class="chi-cart-bow" viewBox="0 0 44 22" aria-hidden="true">
          <path d="M20 10C14 2 4 2 3 9C2 17 12 19 20 13M24 10C30 2 40 2 41 9C42 17 32 19 24 13" fill="var(--chi-pink-soft)" stroke="var(--chi-pink-strong)" stroke-width="2"/>
          <circle cx="22" cy="11" r="5" fill="var(--chi-warm-card)" stroke="var(--chi-pink-strong)" stroke-width="2"/>
        </svg>
        <svg class="chi-cart-plus" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5V27M5 16H27" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>
        <span class="viz-badge" id="chi-cart-count">0</span>
      </button>
      <button type="button" class="btn btn-ghost chi-tab" data-page="orders">
        <img class="chi-nav-icon" src="${dataUri('nav-orders.webp')}" alt="" aria-hidden="true"><span>订单</span>
      </button>
      <button type="button" class="btn btn-ghost chi-tab" data-page="profile">
        <img class="chi-nav-icon" src="${dataUri('nav-profile.webp')}" alt="" aria-hidden="true"><span>我的</span>
        <span class="viz-badge chi-hidden" id="chi-unread">2</span>
      </button>
    </nav>`;

html = html.replace(
  /\s{4}<nav class="chi-tabbar"[\s\S]*?<\/nav>/,
  navMarkup
);

const assetBlock = `const referenceAssets = {
    hero: '${dataUri('home-hero.webp')}',
    breakfast: '${dataUri('category-breakfast.webp')}',
    lunch: '${dataUri('category-lunch.webp')}',
    dinner: '${dataUri('category-dinner.webp')}',
    drink: '${dataUri('category-drink.webp')}'
  };`;

html = html.replace(
  /const referenceAssets = \{[\s\S]*?\n  \};/,
  assetBlock
);
fs.writeFileSync(visualPath, html, 'utf8');
