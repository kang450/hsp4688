'use client';

import { useEffect, useMemo, useState } from 'react';

type View = 'explore' | 'mall' | 'me' | 'cart' | 'product' | 'trace' | 'shop';
type Product = { id: string; name: string; tea: string; origin: string; factory: string; price: number; story: string };

const products: Product[] = [
  { id: 'anxi-tieguanyin', name: '云岭 · 清香铁观音', tea: '乌龙茶', origin: '福建 · 安溪 · 西坪', factory: '溪谷制茶所', price: 168, story: '沿着安溪西坪的晨雾，把兰花香、岩韵与细密回甘封存在一盏茶里。' },
  { id: 'anxi-nongxiang', name: '古厝 · 浓香铁观音', tea: '乌龙茶', origin: '福建 · 安溪 · 感德', factory: '古厝茶作', price: 228, story: '炭火慢焙让茶汤更沉稳，像山间古厝的木窗，留下温暖、厚实的尾韵。' },
  { id: 'anxi-benshan', name: '溪畔 · 本山茶', tea: '乌龙茶', origin: '福建 · 安溪 · 龙涓', factory: '溪畔茶研', price: 138, story: '清透的花香与轻柔的山野感，适合从第一泡开始慢慢认识安溪。' },
];

const regions = [
  { name: '闽南乌龙', code: '01 / FUJIAN', note: '安溪、漳平与潮州山场', tea: '铁观音 · 水仙' },
  { name: '江南绿茶', code: '02 / JIANGNAN', note: '雨水丰沛的春日茶园', tea: '龙井 · 碧螺春' },
  { name: '西南古树', code: '03 / SOUTHWEST', note: '云贵高原的古茶树群落', tea: '普洱 · 滇红' },
  { name: '华南红茶', code: '04 / SOUTH', note: '山海之间的发酵香气', tea: '英德红茶 · 单丛' },
];

function Icon({ name, size = 18 }: { name: 'search' | 'cart' | 'user' | 'arrow' | 'pin' | 'leaf' | 'plus' | 'minus'; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>,
    cart: <><path d="M3 4h2l2 11h10l2-8H6" /><circle cx="9" cy="20" r="1" /><circle cx="17" cy="20" r="1" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    pin: <><path d="M12 21s6-5.1 6-11a6 6 0 1 0-12 0c0 5.9 6 11 6 11Z" /><circle cx="12" cy="10" r="2" /></>,
    leaf: <><path d="M20 4C11 4 6 8 6 14c0 3 2 5 5 5 6 0 9-5 9-15Z" /><path d="M4 20c2-4 5-7 10-9" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function SiteShell({ initialView, productId }: { initialView: View; productId?: string }) {
  const [view, setView] = useState<View>(initialView);
  const [selectedProduct, setSelectedProduct] = useState<Product>(products.find((p) => p.id === productId) ?? products[0]);
  const [cart, setCart] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined') return {};
    try { return JSON.parse(localStorage.getItem('tea-record-cart') ?? '{}'); } catch { return {}; }
  });
  const [explored, setExplored] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => { localStorage.setItem('tea-record-cart', JSON.stringify(cart)); }, [cart]);

  const cartCount = Object.values(cart).reduce((sum, value) => sum + value, 0);
  const cartProducts = Object.entries(cart).map(([id, quantity]) => ({ product: products.find((item) => item.id === id) ?? products[0], quantity }));
  const cartTotal = cartProducts.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const filteredProducts = useMemo(() => products.filter((item) => `${item.name}${item.tea}${item.origin}`.includes(query)), [query]);

  function navigate(next: View, nextProduct?: Product) {
    const route = next === 'explore' ? '/' : next === 'mall' ? '/mall' : next === 'me' ? '/me' : next === 'cart' ? '/cart' : next === 'product' ? `/products/${nextProduct?.id ?? selectedProduct.id}` : next === 'trace' ? `/trace/${nextProduct?.id ?? selectedProduct.id}` : `/shops/${nextProduct?.id ?? 'xigu-tea'}`;
    window.history.pushState({}, '', route); setView(next); if (nextProduct) setSelectedProduct(nextProduct); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  useEffect(() => {
    const onPop = () => { const path = window.location.pathname; const next: View = path.startsWith('/mall') ? 'mall' : path.startsWith('/me') ? 'me' : path.startsWith('/cart') ? 'cart' : path.startsWith('/trace') ? 'trace' : path.startsWith('/products') ? 'product' : path.startsWith('/shops') ? 'shop' : 'explore'; setView(next); const id = path.split('/').pop(); if (id) setSelectedProduct(products.find((item) => item.id === id) ?? products[0]); };
    window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop);
  }, []);
  function addToCart(product: Product) { setCart((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + 1 })); }

  return <div className="site-frame">
    <header className="site-header"><button className="brand" aria-label="返回探索首页" onClick={() => navigate('explore')}><span className="brand-mark">茶</span><span className="brand-copy"><strong>茶录</strong><span>以地寻茶</span></span></button><nav className="main-nav" aria-label="主导航"><button className={`nav-link ${view === 'explore' ? 'active' : ''}`} onClick={() => navigate('explore')}>探索</button><button className={`nav-link ${view === 'mall' || view === 'product' || view === 'shop' || view === 'trace' ? 'active' : ''}`} onClick={() => navigate('mall')}>商城</button><button className={`nav-link ${view === 'me' ? 'active' : ''}`} onClick={() => navigate('me')}>我的</button></nav><div className="header-actions"><button className="icon-button" aria-label="查看个人资料" onClick={() => navigate('me')}><Icon name="user" /></button><button className="icon-button" aria-label={`购物车，${cartCount}件商品`} onClick={() => navigate('cart')}><Icon name="cart" />{cartCount > 0 && <span className="cart-count">{cartCount}</span>}</button></div></header>
    <main className="page-shell">
      {view === 'explore' && <ExploreView explored={explored} setExplored={setExplored} navigate={navigate} selectedProduct={selectedProduct} addToCart={addToCart} />}
      {view === 'mall' && <MallView query={query} setQuery={setQuery} products={filteredProducts} navigate={navigate} addToCart={addToCart} />}
      {view === 'me' && <ProfileView navigate={navigate} />}
      {view === 'cart' && <CartView items={cartProducts} total={cartTotal} navigate={navigate} />}
      {view === 'product' && <ProductView product={selectedProduct} navigate={navigate} addToCart={addToCart} />}
      {view === 'trace' && <TraceView product={selectedProduct} navigate={navigate} />}
      {view === 'shop' && <ShopView product={selectedProduct} navigate={navigate} addToCart={addToCart} />}
      <footer className="footer-note"><span><strong>茶录</strong> · 一期仅开放福建安溪样板数据</span><span>所有内容均为演示数据，来源状态可追溯</span></footer>
    </main>
  </div>;
}

function ExploreView({ explored, setExplored, navigate, selectedProduct, addToCart }: { explored: boolean; setExplored: (value: boolean) => void; navigate: (view: View, product?: Product) => void; selectedProduct: Product; addToCart: (product: Product) => void }) {
  return <>
    <section className="explore-hero" aria-labelledby="explore-title"><div className="hero-topline"><span>TEA ATLAS / 01</span><span>安溪样板 · 地图模式</span></div><div className="hero-copy"><span className="eyebrow">探索茶的来处</span><h1 id="explore-title">以地寻茶<span>TEA, FOUND BY PLACE</span></h1><p>把一杯茶放回山脉、云雾与人的日常里。先从安溪开始，沿着产地和工艺，找到属于你的那一泡。</p><div className="hero-actions"><button className="primary-button" onClick={() => setExplored(true)}>{explored ? '已定位安溪' : '开始探索'} <Icon name="arrow" size={16} /></button><button className="ghost-button" onClick={() => navigate('mall')}>进入茶集</button></div><div className="hero-footnote"><strong>· 12°58′N</strong><span>福建 · 泉州 · 安溪</span></div></div><div className="map-stage" aria-label="安溪茶区示意地图"><div className="map-grid" /><div className="map-landmass" /><div className="map-coast" /><div className="map-route" /><div className="map-marker marker-anz"><span>茶</span></div><div className="map-marker marker-quanzhou" /><div className="map-marker marker-wuyi" /><span className="map-label label-anz">安溪茶区</span><span className="map-label label-fujian">福建</span><div className="map-control-stack"><button className="map-control" aria-label="放大地图"><Icon name="plus" /></button><button className="map-control" aria-label="缩小地图"><Icon name="minus" /></button><button className="map-control" aria-label="定位安溪"><Icon name="pin" /></button></div><div className="map-caption"><strong>{explored ? '已抵达：安溪' : '中国 · 茶区总览'}</strong><span>{explored ? '沿着山路继续查看工艺和茶园' : '拖动、缩放，或从一条茶路开始'}</span></div></div><aside className="info-panel" aria-label="安溪茶区信息"><div className="panel-kicker"><span>当前茶区 / L4</span><span>DEMO DATA</span></div><h2>安溪县</h2><p>闽南乌龙的重要产区，海拔与雾气共同塑造了铁观音清锐、细密的香气轮廓。</p><div className="fact-list"><div className="fact"><span>代表茶</span><strong>铁观音</strong></div><div className="fact"><span>样板茶园</span><strong>3 处</strong></div><div className="fact"><span>可追溯</span><strong>100%</strong></div></div><div className="panel-actions"><button className="ghost-button" onClick={() => navigate('trace', selectedProduct)}>看茶路</button><button className="primary-button" onClick={() => navigate('mall')}>看茶集 <Icon name="arrow" size={15} /></button></div></aside><div className="explore-layers" aria-label="地图层级"><button className="layer-pill active">安溪</button><button className="layer-pill">泉州</button><button className="layer-pill">福建</button><button className="layer-pill">中国</button><button className="layer-pill">茶区知识</button></div></section>
    <section className="content-section" aria-labelledby="regions-title"><div className="section-heading"><div><span className="eyebrow">从一片叶子开始</span><h2 id="regions-title">四大茶区，四种山场性格</h2></div><p>先从可验证的样板开始，逐步展开茶区、工艺和人的故事。</p></div><div className="region-grid">{regions.map((region, index) => <article className="region-card" key={region.name}><small>{region.code}</small><div className="region-icon"><Icon name={index === 0 ? 'leaf' : 'pin'} size={19} /></div><h3>{region.name}</h3><p>{region.note}<br /><strong>{region.tea}</strong></p></article>)}</div></section>
    <section className="content-section" aria-labelledby="daily-title"><div className="section-heading"><div><span className="eyebrow">今日茶集</span><h2 id="daily-title">把安溪带回家</h2></div><button className="ghost-button" onClick={() => navigate('mall')}>查看全部 <Icon name="arrow" size={15} /></button></div><div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} addToCart={() => addToCart(product)} />)}</div></section>
  </>;
}

function MallView({ query, setQuery, products: shownProducts, navigate, addToCart }: { query: string; setQuery: (value: string) => void; products: Product[]; navigate: (view: View, product?: Product) => void; addToCart: (product: Product) => void }) {
  return <><div className="section-heading"><div><span className="eyebrow">茶集 / MALL</span><h2>一盏茶的来处</h2></div><span className="demo-badge">演示商城 · 安溪一期</span></div><div className="mall-layout"><aside className="filter-card"><h3>筛选</h3><div className="filter-group"><label><input type="checkbox" defaultChecked /> 安溪茶区</label><label><input type="checkbox" /> 福建其他</label></div><div className="filter-group"><label><input type="checkbox" /> 清香型</label><label><input type="checkbox" /> 浓香型</label></div><div className="filter-group"><label><input type="checkbox" /> 乌龙茶</label><label><input type="checkbox" /> 绿茶</label></div></aside><div><div className="mall-toolbar"><label className="search-box"><Icon name="search" size={17} /><span className="sr-only">搜索茶品</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索茶名、茶区或工艺" /></label><span className="demo-badge">{shownProducts.length} 款样板茶品</span></div><div className="product-grid">{shownProducts.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} addToCart={() => addToCart(product)} />)}</div>{shownProducts.length === 0 && <div className="empty-state"><div><strong>还没有找到这款茶</strong><span>试试“铁观音”或“安溪”</span></div></div>}</div></div></>;
}

function ProductCard({ product, navigate, addToCart }: { product: Product; navigate: (view: View, product?: Product) => void; addToCart: () => void }) {
  return <article className="product-card"><button className="product-art" aria-label={`查看${product.name}`} onClick={() => navigate('product', product)}><div className="tea-jar" /></button><div className="product-info"><h3>{product.name}</h3><div className="product-meta"><span>{product.origin}</span><span>{product.tea}</span></div><div className="product-price">¥{product.price}<small>/ 50g</small></div><div className="product-actions"><button className="ghost-button" onClick={() => navigate('trace', product)}>看溯源</button><button className="primary-button" onClick={addToCart}>加入茶集</button></div></div></article>;
}

function ProfileView({ navigate }: { navigate: (view: View, product?: Product) => void }) {
  return <><div className="section-heading"><div><span className="eyebrow">我的茶录 / PROFILE</span><h2>把走过的茶路留下来</h2></div><span className="demo-badge">固定 Demo 用户</span></div><div className="profile-grid"><section className="profile-card"><div className="profile-avatar">寻</div><h3>山岚访客</h3><p>从安溪开始记录你的茶地图</p><div className="profile-stats"><div><strong>06</strong><span>探索记录</span></div><div><strong>03</strong><span>收藏茶品</span></div><div><strong>02</strong><span>茶区足迹</span></div></div></section><section className="history-card"><h3>最近的茶路</h3><div className="history-item"><div className="mini-art">安溪</div><div><strong>安溪县 · 铁观音</strong><span>从产地到茶汤的完整样板</span></div><time>刚刚</time></div><div className="history-item"><div className="mini-art">西坪</div><div><strong>西坪茶园 · 云岭</strong><span>查看了 3 个工艺节点</span></div><time>昨天</time></div><div className="history-item"><div className="mini-art">茶集</div><div><strong>云岭 · 清香铁观音</strong><span>已加入收藏</span></div><time>08.23</time></div><button className="ghost-button" onClick={() => navigate('trace', products[0])}>继续上次探索 <Icon name="arrow" size={15} /></button></section></div></>;
}

function CartView({ items, total, navigate }: { items: { product: Product; quantity: number }[]; total: number; navigate: (view: View, product?: Product) => void }) {
  return <><div className="section-heading"><div><span className="eyebrow">茶集 / CART</span><h2>准备好的一壶茶</h2></div><span className="demo-badge">订单仅作演示</span></div>{items.length === 0 ? <div className="empty-state"><div><strong>茶集还是空的</strong><span>去商城挑一款来自安溪的茶吧</span><div style={{ marginTop: 18 }}><button className="primary-button" onClick={() => navigate('mall')}>去逛茶集 <Icon name="arrow" size={15} /></button></div></div></div> : <div className="cart-layout"><section className="cart-card"><h3>已选茶品 · {items.length} 款</h3>{items.map(({ product, quantity }) => <div className="cart-line" key={product.id}><div className="mini-art">茶录</div><div><h4>{product.name}</h4><p>{product.origin} · {quantity} 份</p></div><strong>¥{product.price * quantity}</strong></div>)}</section><aside className="summary-card"><h3>订单摘要</h3><div className="summary-row"><span>茶品小计</span><span>¥{total}</span></div><div className="summary-row"><span>安溪茶路服务</span><span>¥0</span></div><div className="summary-total"><span>合计</span><strong>¥{total}</strong></div><button className="primary-button" style={{ width: '100%', marginTop: 22 }}>确认体验</button></aside></div>}</>;
}

function ProductView({ product, navigate, addToCart }: { product: Product; navigate: (view: View, product?: Product) => void; addToCart: (product: Product) => void }) {
  return <><button className="ghost-button" onClick={() => navigate('mall')}><span aria-hidden="true">←</span> 返回茶集</button><div className="product-detail" style={{ marginTop: 20 }}><div className="detail-art"><div className="tea-jar" /></div><div className="detail-copy"><span className="eyebrow">安溪 / 产品预览</span><h1>{product.name}</h1><p>{product.story}</p><div className="detail-price">¥{product.price}<small> / 50g</small></div><div className="detail-specs"><div className="detail-spec"><span>产地</span><strong>{product.origin}</strong></div><div className="detail-spec"><span>制茶所</span><strong>{product.factory}</strong></div><div className="detail-spec"><span>茶类</span><strong>{product.tea}</strong></div><div className="detail-spec"><span>演示状态</span><strong>可追溯</strong></div></div><div className="hero-actions"><button className="primary-button" onClick={() => addToCart(product)}>加入茶集</button><button className="ghost-button" onClick={() => navigate('trace', product)}>查看溯源 <Icon name="arrow" size={15} /></button></div></div></div></>;
}

function TraceView({ product, navigate }: { product: Product; navigate: (view: View, product?: Product) => void }) {
  return <><button className="ghost-button" onClick={() => navigate('product', product)}><span aria-hidden="true">←</span> 返回产品</button><section className="trace-banner" style={{ marginTop: 20 }}><div><span className="eyebrow">溯源 / TRACE MAP</span><h1>从山场到杯中，茶路有迹可循。</h1><p>这是茶录的安溪完整纵向样板：把产地、茶园、工艺与商品串成一条可以被再次打开的路径。</p><div className="hero-actions"><button className="primary-button" onClick={() => navigate('shop', product)}>查看制茶所 <Icon name="arrow" size={15} /></button></div></div><div className="trace-visual"><div className="trace-node node-1"><Icon name="pin" size={18} /></div><span className="trace-node-label node-label-1">安溪 · 西坪</span><div className="trace-node node-2"><Icon name="leaf" size={18} /></div><span className="trace-node-label node-label-2">晨雾采摘</span><div className="trace-node node-3"><span>茶</span></div><span className="trace-node-label node-label-3">{product.name.split(' · ')[0]}</span></div></section><div className="trace-steps"><div className="trace-step"><strong>01 · 山场</strong><span>福建泉州安溪</span></div><div className="trace-step"><strong>02 · 茶园</strong><span>西坪高山样板</span></div><div className="trace-step"><strong>03 · 工艺</strong><span>摇青 · 炭焙</span></div><div className="trace-step"><strong>04 · 茶集</strong><span>可回到产品页</span></div></div></>;
}

function ShopView({ product, navigate, addToCart }: { product: Product; navigate: (view: View, product?: Product) => void; addToCart: (product: Product) => void }) {
  return <><button className="ghost-button" onClick={() => navigate('trace', product)}><span aria-hidden="true">←</span> 返回茶路</button><section className="trace-banner" style={{ marginTop: 20 }}><div><span className="eyebrow">制茶所 / SHOP</span><h1>{product.factory}</h1><p>我们把一间虚构的安溪制茶所，作为茶录第一阶段的示例节点。这里连接茶园、工艺和一款可以回到溯源地图的产品。</p><div className="hero-actions"><button className="primary-button" onClick={() => addToCart(product)}>把代表茶加入茶集</button><button className="ghost-button" onClick={() => navigate('product', product)}>查看产品</button></div></div><div className="trace-visual"><div className="trace-node node-1"><Icon name="pin" size={18} /></div><span className="trace-node-label node-label-1">安溪 · 感德</span><div className="trace-node node-2"><Icon name="leaf" size={18} /></div><span className="trace-node-label node-label-2">慢焙工艺</span><div className="trace-node node-3"><span>茶</span></div><span className="trace-node-label node-label-3">代表茶品</span></div></section></>;
}

