'use client';

import { useEffect, useMemo, useState } from 'react';

type View = 'explore' | 'dashboard' | 'mall' | 'me' | 'cart' | 'product' | 'trace' | 'shop';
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

function Icon({ name, size = 18 }: { name: 'search' | 'cart' | 'user' | 'arrow' | 'pin' | 'leaf' | 'plus' | 'minus' | 'pulse' | 'chart' | 'shield' | 'stack' | 'spark' | 'clock'; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>,
    cart: <><path d="M3 4h2l2 11h10l2-8H6" /><circle cx="9" cy="20" r="1" /><circle cx="17" cy="20" r="1" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    pin: <><path d="M12 21s6-5.1 6-11a6 6 0 1 0-12 0c0 5.9 6 11 6 11Z" /><circle cx="12" cy="10" r="2" /></>,
    leaf: <><path d="M20 4C11 4 6 8 6 14c0 3 2 5 5 5 6 0 9-5 9-15Z" /><path d="M4 20c2-4 5-7 10-9" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    pulse: <><path d="M3 12h4l2.2-6 4.2 12 2.2-6H21" /></>,
    chart: <><path d="M4 19V5" /><path d="M4 19h17" /><path d="m7 15 3-4 3 2 5-7" /></>,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    stack: <><path d="m12 3 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4" /><path d="m4 17 8 4 8-4" /></>,
    spark: <><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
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
    const route = next === 'explore' ? '/' : next === 'dashboard' ? '/dashboard' : next === 'mall' ? '/mall' : next === 'me' ? '/me' : next === 'cart' ? '/cart' : next === 'product' ? `/products/${nextProduct?.id ?? selectedProduct.id}` : next === 'trace' ? `/trace/${nextProduct?.id ?? selectedProduct.id}` : `/shops/${nextProduct?.id ?? 'xigu-tea'}`;
    window.history.pushState({}, '', route); setView(next); if (nextProduct) setSelectedProduct(nextProduct); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  useEffect(() => {
    const onPop = () => { const path = window.location.pathname; const next: View = path.startsWith('/dashboard') ? 'dashboard' : path.startsWith('/mall') ? 'mall' : path.startsWith('/me') ? 'me' : path.startsWith('/cart') ? 'cart' : path.startsWith('/trace') ? 'trace' : path.startsWith('/products') ? 'product' : path.startsWith('/shops') ? 'shop' : 'explore'; setView(next); const id = path.split('/').pop(); if (id) setSelectedProduct(products.find((item) => item.id === id) ?? products[0]); };
    window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop);
  }, []);
  function addToCart(product: Product) { setCart((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + 1 })); }

  return <div className="site-frame">
    <header className="site-header"><button className="brand" aria-label="返回探索首页" onClick={() => navigate('explore')}><span className="brand-mark">茶</span><span className="brand-copy"><strong>茶录</strong><span>以地寻茶</span></span></button><nav className="main-nav" aria-label="主导航"><button className={`nav-link ${view === 'explore' ? 'active' : ''}`} onClick={() => navigate('explore')}>探索</button><button className={`nav-link ${view === 'dashboard' ? 'active' : ''}`} onClick={() => navigate('dashboard')}>看板</button><button className={`nav-link ${view === 'mall' || view === 'product' || view === 'shop' || view === 'trace' ? 'active' : ''}`} onClick={() => navigate('mall')}>商城</button><button className={`nav-link ${view === 'me' ? 'active' : ''}`} onClick={() => navigate('me')}>我的</button></nav><div className="header-actions"><span className="header-status"><span className="status-dot" />样板运行中</span><button className="icon-button" aria-label="查看个人资料" onClick={() => navigate('me')}><Icon name="user" /></button><button className="icon-button" aria-label={`购物车，${cartCount}件商品`} onClick={() => navigate('cart')}><Icon name="cart" />{cartCount > 0 && <span className="cart-count">{cartCount}</span>}</button></div></header>
    <main className="page-shell">
      {view === 'explore' && <ExploreView explored={explored} setExplored={setExplored} navigate={navigate} selectedProduct={selectedProduct} addToCart={addToCart} />}
      {view === 'dashboard' && <DashboardView navigate={navigate} />}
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
    <section className="explore-hero" aria-labelledby="explore-title"><div className="hero-topline"><span>TEA ATLAS / 01</span><span>安溪样板 · 地图模式</span></div><div className="hero-copy"><span className="eyebrow">探索茶的来处</span><h1 id="explore-title">以地寻茶<span>TEA, FOUND BY PLACE</span></h1><p>把一杯茶放回山脉、云雾与人的日常里。先从安溪开始，沿着产地和工艺，找到属于你的那一泡。</p><div className="hero-actions"><button className="primary-button" onClick={() => setExplored(true)}>{explored ? '已定位安溪' : '开始探索'} <Icon name="arrow" size={16} /></button><button className="ghost-button" onClick={() => navigate('mall')}>进入茶集</button><button className="hero-text-button" onClick={() => navigate('dashboard')}><Icon name="chart" size={15} /> 查看经营看板</button></div><div className="hero-footnote"><strong>· 12°58′N</strong><span>福建 · 泉州 · 安溪</span></div></div><div className="map-stage" aria-label="安溪茶区示意地图"><div className="map-grid" /><div className="map-landmass" /><div className="map-coast" /><div className="map-route" /><div className="map-marker marker-anz"><span>茶</span></div><div className="map-marker marker-quanzhou" /><div className="map-marker marker-wuyi" /><span className="map-label label-anz">安溪茶区</span><span className="map-label label-fujian">福建</span><div className="map-control-stack"><button className="map-control" aria-label="放大地图"><Icon name="plus" /></button><button className="map-control" aria-label="缩小地图"><Icon name="minus" /></button><button className="map-control" aria-label="定位安溪"><Icon name="pin" /></button></div><div className="map-caption"><strong>{explored ? '已抵达：安溪' : '中国 · 茶区总览'}</strong><span>{explored ? '沿着山路继续查看工艺和茶园' : '拖动、缩放，或从一条茶路开始'}</span></div></div><aside className="info-panel" aria-label="安溪茶区信息"><div className="panel-kicker"><span>当前茶区 / L4</span><span>DEMO DATA</span></div><h2>安溪县</h2><p>闽南乌龙的重要产区，海拔与雾气共同塑造了铁观音清锐、细密的香气轮廓。</p><div className="fact-list"><div className="fact"><span>代表茶</span><strong>铁观音</strong></div><div className="fact"><span>样板茶园</span><strong>3 处</strong></div><div className="fact"><span>可追溯</span><strong>100%</strong></div></div><div className="panel-actions"><button className="ghost-button" onClick={() => navigate('trace', selectedProduct)}>看茶路</button><button className="primary-button" onClick={() => navigate('mall')}>看茶集 <Icon name="arrow" size={15} /></button></div></aside><div className="explore-layers" aria-label="地图层级"><button className="layer-pill active">安溪</button><button className="layer-pill">泉州</button><button className="layer-pill">福建</button><button className="layer-pill">中国</button><button className="layer-pill">茶区知识</button></div></section>
    <LeadershipSnapshot navigate={navigate} />
    <section className="content-section" aria-labelledby="regions-title"><div className="section-heading"><div><span className="eyebrow">从一片叶子开始</span><h2 id="regions-title">四大茶区，四种山场性格</h2></div><p>先从可验证的样板开始，逐步展开茶区、工艺和人的故事。</p></div><div className="region-grid">{regions.map((region, index) => <article className="region-card" key={region.name}><small>{region.code}</small><div className="region-icon"><Icon name={index === 0 ? 'leaf' : 'pin'} size={19} /></div><h3>{region.name}</h3><p>{region.note}<br /><strong>{region.tea}</strong></p></article>)}</div></section>
    <section className="content-section" aria-labelledby="daily-title"><div className="section-heading"><div><span className="eyebrow">今日茶集</span><h2 id="daily-title">把安溪带回家</h2></div><button className="ghost-button" onClick={() => navigate('mall')}>查看全部 <Icon name="arrow" size={15} /></button></div><div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} navigate={navigate} addToCart={() => addToCart(product)} />)}</div></section>
  </>;
}

function LeadershipSnapshot({ navigate }: { navigate: (view: View, product?: Product) => void }) {
  return <section className="leadership-snapshot" aria-labelledby="snapshot-title">
    <div className="snapshot-heading"><div><span className="eyebrow">旗舰版 / EXECUTIVE SNAPSHOT</span><h2 id="snapshot-title">一眼看懂茶录的增长逻辑</h2></div><button className="ghost-button" onClick={() => navigate('dashboard')}>打开完整驾驶舱 <Icon name="arrow" size={15} /></button></div>
    <div className="snapshot-grid">
      <article className="snapshot-card snapshot-card--hero"><div className="snapshot-card-top"><span>品牌资产</span><Icon name="spark" size={18} /></div><strong>从产地到茶集</strong><p>把一段茶路拆成可理解、可验证、可复购的内容资产。</p><div className="snapshot-flow"><span>山场</span><i>→</i><span>茶园</span><i>→</i><span>工艺</span><i>→</i><span>茶集</span></div></article>
      <article className="snapshot-card"><div className="snapshot-card-top"><span>茶区覆盖</span><Icon name="pin" size={18} /></div><strong>12</strong><p>重点茶区样板节点</p><div className="mini-bars" aria-hidden="true"><i style={{ height: '42%' }} /><i style={{ height: '58%' }} /><i style={{ height: '52%' }} /><i style={{ height: '76%' }} /><i style={{ height: '88%' }} /><i style={{ height: '68%' }} /><i style={{ height: '96%' }} /></div></article>
      <article className="snapshot-card"><div className="snapshot-card-top"><span>溯源完整度</span><Icon name="shield" size={18} /></div><strong>98.4<span>%</span></strong><p>从山场到批次的可信链路</p><div className="meter"><span style={{ width: '98.4%' }} /></div><small className="snapshot-note">较上月 <b>+6.2%</b></small></article>
      <article className="snapshot-card"><div className="snapshot-card-top"><span>内容复访</span><Icon name="pulse" size={18} /></div><strong>4,280</strong><p>近 30 日样板访问人次</p><div className="snapshot-trend"><span>+18.6%</span><svg viewBox="0 0 120 32" role="img" aria-label="内容复访趋势上升"><path d="M2 26 C16 24 17 20 28 21 S42 11 53 16 S67 19 75 12 S89 9 98 11 S107 3 118 5" /></svg></div></article>
    </div>
  </section>;
}

function DashboardView({ navigate }: { navigate: (view: View, product?: Product) => void }) {
  return <>
    <section className="dashboard-hero" aria-labelledby="dashboard-title">
      <div className="dashboard-hero-copy"><span className="eyebrow">TEA RECORD / INTELLIGENCE</span><h1 id="dashboard-title">茶录品牌驾驶舱</h1><p>用一张看板，把茶区覆盖、溯源可信度、内容热度与茶集转化放在同一条叙事线上。</p><div className="dashboard-hero-actions"><button className="primary-button" onClick={() => navigate('mall')}>查看茶集 <Icon name="arrow" size={15} /></button><button className="ghost-button" onClick={() => navigate('trace', products[0])}>打开溯源样板</button></div></div>
      <div className="dashboard-live-card"><div className="live-card-top"><span className="live-indicator"><i />样板状态</span><span>2026.08 · Q3</span></div><div className="live-score"><strong>94</strong><span>品牌内容完成度<br /><b>较上期 +12.8%</b></span></div><div className="live-card-bottom"><span><Icon name="clock" size={14} /> 最近更新 08:42</span><span><Icon name="shield" size={14} /> 数据可追溯</span></div></div>
    </section>

    <section className="dashboard-stat-grid" aria-label="核心经营指标">
      <article className="dashboard-stat"><div><span>重点茶区</span><Icon name="pin" size={17} /></div><strong>12</strong><small><b>+3</b> 本季度新增样板</small></article>
      <article className="dashboard-stat"><div><span>溯源批次</span><Icon name="shield" size={17} /></div><strong>98.4<span>%</span></strong><small><b>+6.2%</b> 链路完整度</small></article>
      <article className="dashboard-stat"><div><span>茶集成交额</span><Icon name="chart" size={17} /></div><strong>¥86.4k</strong><small><b>+24.8%</b> 对比上月样板值</small></article>
      <article className="dashboard-stat"><div><span>内容复访</span><Icon name="pulse" size={17} /></div><strong>4,280</strong><small><b>+18.6%</b> 近 30 日累计</small></article>
    </section>

    <section className="dashboard-layout" aria-label="趋势与覆盖分析">
      <article className="dashboard-panel trend-panel"><div className="dashboard-panel-head"><div><span className="panel-label">CONTENT SIGNAL / 30 DAYS</span><h2>产地内容热度</h2></div><div className="segmented-control"><button className="active" aria-pressed="true">近 30 日</button><button aria-pressed="false">本季度</button></div></div><div className="trend-summary"><strong>+18.6%</strong><span>较上一周期</span><span className="trend-legend"><i className="legend-dot legend-dot--teal" />内容关注 <i className="legend-dot legend-dot--amber" />茶集转化</span></div><div className="trend-chart"><svg viewBox="0 0 640 220" role="img" aria-labelledby="trend-chart-title"><title id="trend-chart-title">最近十二周产地内容热度与茶集转化趋势</title><defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2b8780" stopOpacity=".22" /><stop offset="100%" stopColor="#2b8780" stopOpacity="0" /></linearGradient></defs><g className="chart-grid"><line x1="0" y1="35" x2="640" y2="35" /><line x1="0" y1="90" x2="640" y2="90" /><line x1="0" y1="145" x2="640" y2="145" /><line x1="0" y1="200" x2="640" y2="200" /></g><path className="chart-area" d="M0 174 C30 168 35 155 62 160 S100 129 127 143 S167 118 190 126 S224 99 252 111 S289 95 318 101 S351 74 380 86 S415 68 444 75 S483 51 510 60 S547 42 575 49 S609 26 640 31 L640 220 L0 220 Z" /><path className="chart-line chart-line--teal" d="M0 174 C30 168 35 155 62 160 S100 129 127 143 S167 118 190 126 S224 99 252 111 S289 95 318 101 S351 74 380 86 S415 68 444 75 S483 51 510 60 S547 42 575 49 S609 26 640 31" /><path className="chart-line chart-line--amber" d="M0 191 C31 185 45 179 67 181 S105 166 128 174 S165 149 193 158 S232 148 255 151 S294 135 322 143 S355 119 383 132 S417 112 448 118 S484 102 513 110 S552 84 579 99 S611 76 640 83" /></svg><div className="chart-axis"><span>第 01 周</span><span>第 04 周</span><span>第 08 周</span><span>第 12 周</span></div></div></article>
      <aside className="dashboard-panel coverage-panel"><div className="dashboard-panel-head"><div><span className="panel-label">REGION COVERAGE / L4</span><h2>茶区覆盖</h2></div><button className="icon-button" aria-label="查看茶区地图" onClick={() => navigate('explore')}><Icon name="arrow" size={16} /></button></div><p className="panel-description">先把样板做深，再把故事复制到更多山场。</p><div className="coverage-list"><div className="coverage-item"><div><span>安溪 · 西坪</span><b>96%</b></div><div className="coverage-bar"><i style={{ width: '96%' }} /></div><small>茶园 / 工艺 / 批次</small></div><div className="coverage-item"><div><span>安溪 · 感德</span><b>82%</b></div><div className="coverage-bar"><i style={{ width: '82%' }} /></div><small>茶园 / 工艺</small></div><div className="coverage-item"><div><span>武夷 · 慧苑</span><b>71%</b></div><div className="coverage-bar"><i style={{ width: '71%' }} /></div><small>产地 / 茶园</small></div><div className="coverage-item"><div><span>凤凰 · 乌岽</span><b>58%</b></div><div className="coverage-bar"><i style={{ width: '58%' }} /></div><small>产地建档中</small></div></div><button className="text-link" onClick={() => navigate('explore')}>打开茶区地图 <Icon name="arrow" size={14} /></button></aside>
    </section>

    <section className="dashboard-lower-grid" aria-label="品牌运营信号">
      <article className="dashboard-panel score-panel"><div className="dashboard-panel-head"><div><span className="panel-label">TRUST INDEX / SAMPLE</span><h2>可信度指数</h2></div><Icon name="shield" size={19} /></div><div className="score-content"><div className="score-ring"><span>94<small>%</small></span></div><div><strong>链路清晰</strong><p>每一个关键节点都有来源说明、状态标识和下一步入口。</p><span className="positive-chip"><Icon name="spark" size={13} /> 高于行业样板均值</span></div></div></article>
      <article className="dashboard-panel timeline-panel"><div className="dashboard-panel-head"><div><span className="panel-label">LATEST JOURNEY / LIVE</span><h2>最新茶路</h2></div><button className="text-link" onClick={() => navigate('trace', products[0])}>查看全部 <Icon name="arrow" size={14} /></button></div><div className="timeline"><div className="timeline-row"><span className="timeline-time">08:42</span><i className="timeline-dot" /><div><strong>安溪 · 西坪</strong><span>完成 2026 春季批次建档</span></div><b>已完成</b></div><div className="timeline-row"><span className="timeline-time">昨天</span><i className="timeline-dot timeline-dot--amber" /><div><strong>云岭 · 清香铁观音</strong><span>新增一条可回溯茶路</span></div><b>已上线</b></div><div className="timeline-row"><span className="timeline-time">08.23</span><i className="timeline-dot timeline-dot--muted" /><div><strong>感德 · 古厝茶作</strong><span>工艺节点进入样板复核</span></div><b>复核中</b></div></div></article>
      <article className="dashboard-panel signal-panel"><div className="dashboard-panel-head"><div><span className="panel-label">NEXT BEST ACTION</span><h2>下一步信号</h2></div><Icon name="spark" size={19} /></div><div className="signal-card"><span>优先级 01</span><strong>补齐感德茶园影像</strong><p>完成后，溯源完整度预计提升至 <b>99.1%</b>。</p><button className="text-link" onClick={() => navigate('trace', products[1])}>查看节点 <Icon name="arrow" size={14} /></button></div><div className="signal-card signal-card--muted"><span>优先级 02</span><strong>上线茶路故事卡</strong><p>把高热度内容导向精选茶集。</p></div></article>
    </section>

    <section className="dashboard-cta"><div><span className="eyebrow">下一阶段 / NEXT RELEASE</span><h2>把一张地图，变成一套品牌资产。</h2><p>安溪只是第一站。茶录已经把“产地叙事、可信溯源、茶集转化”串成可复制的产品骨架。</p></div><button className="primary-button" onClick={() => navigate('mall')}>查看代表茶品 <Icon name="arrow" size={15} /></button></section>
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

