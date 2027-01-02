import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Artwork } from './Artwork';
import { Brand, Icon } from './Icons';
import { Hero } from './Hero';
import { Offers } from './Offers';
import { AccountPreview } from './AccountPreview';
import { StoreHeader, matchesProduct } from './StoreHeader';
import { api, categories, categoryName, money } from './types';
import type { CartItem, Category, Order, OrderProgress, Product, Promotion } from './types';
import './style.css';

const go = (path: string) => { window.location.hash = path; };
const route = () => window.location.hash.slice(1).split('?')[0] || '/';
function routeCategory(): Category | 'ALL' {
  const value = route().split('/')[2];
  return route().startsWith('/catalog/') && categories.some(c => c.value === value) ? value as Category : 'ALL';
}
function routeQuery() { return new URLSearchParams(window.location.hash.split('?')[1] || '').get('q') || ''; }
function readSaved(): number[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('neushop-saved') || '[]');
    return Array.isArray(value) ? value.filter(Number.isSafeInteger) : [];
  } catch { return []; }
}
function rememberOrder(id: number) {
  try {
    const previous: number[] = JSON.parse(localStorage.getItem('neushop-order-ids') || '[]');
    localStorage.setItem('neushop-order-ids', JSON.stringify([id, ...previous.filter(i => i !== id)]));
  } catch { /* Browser storage may be unavailable. */ }
}
function readCart(): CartItem[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('neushop-react-cart') || '[]');
    return Array.isArray(value) ? value.filter((i: CartItem) =>
      Number.isSafeInteger(i.id) && Number.isSafeInteger(i.quantity) && i.quantity > 0 && i.quantity <= 100) : [];
  } catch { return []; }
}
function App() {
  const [page, setPage] = useState(route);
  const [products, setProducts] = useState<Product[]>([]);
  const [trending, setTrending] = useState<number[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [offers, setOffers] = useState<Promotion[]>([]);
  const [promoCode, setPromoCode] = useState('');
  const [cart, setCart] = useState<CartItem[]>(readCart);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [query, setQuery] = useState(routeQuery);
  const [category, setCategory] = useState<Category | 'ALL'>(routeCategory);
  const [saved, setSaved] = useState<number[]>(readSaved);
  const catalogRef = useRef<HTMLElement>(null);
  async function refresh() {
    setLoading(true); setError('');
    try { setProducts(await api<Product[]>('/products')); }
    catch { setError('Không tải được sản phẩm. Hãy kiểm tra backend rồi thử lại.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  useEffect(() => { api<Promotion[]>('/promotions').then(setOffers).catch(() => {}); }, []);
  useEffect(() => { api<number[]>('/trending').then(setTrending).catch(() => {}); }, []);
  useEffect(() => {
    const onHash = () => {
      const next = route(); setPage(next); window.scrollTo(0, 0);
      if (next.startsWith('/catalog')) { setCategory(routeCategory()); setQuery(routeQuery()); }
      else if (next === '/') { setCategory('ALL'); setQuery(''); }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { localStorage.setItem('neushop-react-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  function add(id: number, quantity = 1) {
    const available = Math.min(100, products.find(p => p.id === id)?.stock || 0);
    const inCart = cart.find(i => i.id === id)?.quantity || 0;
    if (inCart + quantity > available) { setNotice('Số lượng vượt tồn kho hiện có'); return; }
    setCart(current => {
      const existing = current.find(i => i.id === id);
      return existing ? current.map(i => i.id === id ? { ...i, quantity: Math.min(100, i.quantity + quantity) } : i)
        : [...current, { id, quantity: Math.min(100, quantity) }];
    });
    setNotice('Đã thêm vào giỏ hàng');
  }
  function changeQuantity(id: number, quantity: number) {
    const available = Math.min(100, products.find(p => p.id === id)?.stock || 0);
    if (quantity > available) { setNotice('Số lượng vượt tồn kho hiện có'); return; }
    setCart(current => quantity <= 0 ? current.filter(i => i.id !== id)
      : current.map(i => i.id === id ? { ...i, quantity } : i));
  }
  const lines = cart.flatMap(item => {
    const product = products.find(p => p.id === item.id);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const count = cart.reduce((sum, i) => sum + i.quantity, 0);
  useEffect(() => { try { localStorage.setItem('neushop-saved', JSON.stringify(saved)); } catch { /* Storage unavailable. */ } }, [saved]);
  function toggleSaved(id: number) {
    setSaved(current => current.includes(id) ? current.filter(i => i !== id) : [...current, id]);
  }
  function openCatalog(type: Category | 'ALL' = 'ALL', term = '') {
    setCategory(type); setQuery(term);
    const path = '/catalog' + (type === 'ALL' ? '' : '/' + type) + (term ? '?q=' + encodeURIComponent(term) : '');
    go(path);
  }
  const home = () => { go('/'); };
  const explore = () => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const showOffers = () => document.getElementById('campus-offers')?.scrollIntoView({ behavior: 'smooth' });
  const filtered = products.filter(p => (category === 'ALL' || p.type === category) &&
    matchesProduct(p, query));
  const selected = page.startsWith('/product/') ? products.find(p => p.id === Number(page.split('/')[2])) : undefined;
  function renderProductCard(p: Product) { return <article className="product-card" key={p.id}>
              <button className={'save-product ' + (saved.includes(p.id) ? 'is-saved' : '')} onClick={() => toggleSaved(p.id)} aria-label={saved.includes(p.id) ? 'Bỏ lưu ' + p.name : 'Lưu ' + p.name} aria-pressed={saved.includes(p.id)}><Icon name="heart" size={18}/></button>
              <a href={'#/product/' + p.id} className="art-link" aria-label={'Xem ' + p.name}><Artwork product={p}/></a>
              <div className="card-body"><div className="card-category">{categoryName(p.type)}</div>
                <a href={'#/product/' + p.id}><h3>{p.name}</h3></a>
                <small className="stock-label">{p.stock > 0 ? 'Còn ' + p.stock + ' sản phẩm' : 'Hết hàng'}</small>
                <div className="card-bottom"><strong>{money(p.price)}</strong>
                  <button className="add-button" disabled={!p.stock} onClick={() => add(p.id)} aria-label={'Thêm ' + p.name + ' vào giỏ'}><Icon name="plus" size={19}/></button>
                </div>
              </div>
            </article>; }
  const catalog = (
<section className="catalog" ref={catalogRef}>
          <div className="section-heading"><div><div className="kicker">THE NEU COLLECTION</div>
            <h2>Sản phẩm NEU</h2><p>Khám phá trang phục và phụ kiện dành cho bạn.</p></div>
            <label className="search"><Icon name="search"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm sản phẩm..." aria-label="Tìm sản phẩm"/></label>
          </div>
          <button className="mobile-filter-toggle secondary" onClick={() => setFilterOpen(!filterOpen)} aria-expanded={filterOpen}><Icon name="settings" size={17}/> Bộ lọc</button>
          <div className={'filters ' + (filterOpen ? 'filters-open' : '')} aria-label="Danh mục">
            <button className={category === 'ALL' ? 'selected' : ''} onClick={() => page.startsWith('/catalog') ? openCatalog('ALL', query) : setCategory('ALL')}><Icon name="grid" size={16}/> Tất cả</button>
            {categories.map(c => <button key={c.value} className={category === c.value ? 'selected' : ''} onClick={() => page.startsWith('/catalog') ? openCatalog(c.value, query) : setCategory(c.value)}>{c.label}</button>)}
          </div>
          {loading ? <p className="empty">Đang tải sản phẩm...</p> : !filtered.length ? <p className="empty">Không tìm thấy sản phẩm phù hợp.</p> :
            <div className="product-grid">{filtered.map(p => renderProductCard(p))}</div>}
        </section>
  );
  return <>
    <StoreHeader page={page} category={selected?.type || category} products={products} trending={trending} cartCount={count} savedCount={saved.length} openCatalog={openCatalog}/>
    <div className={page === '/' ? 'home-masthead' : 'site-masthead'}>
    {page === '/' && <Hero onExplore={explore} onOffers={showOffers}/>}
    </div>
    <main className="shell main">
      {page !== '/' && <Breadcrumb page={page} product={selected} category={category}/>}
      {error && <div className="error" role="alert">{error} <button onClick={() => void refresh()}>Thử lại</button></div>}
      {page === '/' && <>
        <Offers offers={offers} onSelect={code => { setPromoCode(code); setNotice('Đã chọn mã ' + code); explore(); }}/>
        <section className="collections" aria-label="Bộ sưu tập">
          <div className="collection-heading"><div><div className="kicker">NEU CAMPUS EDIT</div>
            <h2>Mua theo bộ sưu tập</h2></div><p>Những món đồ dành cho cộng đồng NEU.</p></div>
          <div className="collection-grid">
            {categories.map((c, index) => {
              const sample = products.find(p => p.type === c.value);
              return <button className={'collection-card collection-' + index} key={c.value}
                onClick={() => { setCategory(c.value); setQuery(''); explore(); }}>
                <span className="collection-copy"><small>0{index + 1} / COLLECTION</small>
                  <strong>{c.label}</strong><span>Khám phá <Icon name="arrow" size={15}/></span></span>
                {sample && <span className="collection-art" aria-hidden="true"><Artwork product={sample}/></span>}
              </button>;
            })}
          </div>
        </section>
        {catalog}
      </>}
      {page.startsWith('/catalog') && catalog}
      {page === '/offers' && <div className="page-section"><Offers offers={offers} onSelect={code => { setPromoCode(code); setNotice('Đã chọn mã ' + code); openCatalog(); }}/></div>}
      {page === '/saved' && <section className="page-section"><div className="kicker">SAVED ITEMS</div><h2>Sản phẩm đã lưu</h2>
        {products.some(p => saved.includes(p.id)) ? <div className="product-grid saved-grid">{products.filter(p => saved.includes(p.id)).map(renderProductCard)}</div>
          : <p className="empty">Bạn chưa lưu sản phẩm nào. <a href="#/catalog">Khám phá sản phẩm</a></p>}</section>}
      {page.startsWith('/product/') && (loading ? <p className="empty">Đang tải...</p> : selected ?
        <ProductDetail key={selected.id} product={selected} add={add}/> : <Empty text="Không tìm thấy sản phẩm." home={home}/>)}
      {page === '/cart' && <section className="page-section"><div className="kicker">YOUR BAG</div><h2>Giỏ hàng</h2>
        {!lines.length ? <Empty text="Giỏ hàng của bạn đang trống." home={home}/> : <div className="two-col">
          <div className="panel">{lines.map(({ product: p, quantity }) => <div className="cart-row" key={p.id}>
            <Artwork product={p}/><div className="row-info"><a href={'#/product/' + p.id}><h3>{p.name}</h3></a><strong>{money(p.price)}</strong></div>
            <Quantity value={quantity} onChange={q => changeQuantity(p.id, q)}/>
            <button className="icon-button" onClick={() => changeQuantity(p.id, 0)} aria-label="Xóa sản phẩm"><Icon name="trash"/></button>
          </div>)}</div>
          <div className="panel summary"><h3>Tóm tắt đơn hàng</h3><div className="summary-line"><span>Số sản phẩm</span><span>{lines.reduce((s,l) => s + l.quantity, 0)}</span></div>
            <div className="summary-total"><span>Tổng cộng</span><strong>{money(total)}</strong></div>
            <button className="primary full" onClick={() => go('/checkout')}>Tiến hành đặt hàng <Icon name="arrow"/></button>
          </div></div>}
      </section>}
      {page === '/checkout' && <Checkout lines={lines.map(l => ({ id: l.product.id, quantity: l.quantity }))} total={total}
        offers={offers} promoCode={promoCode} onPromoChange={setPromoCode}
        onSuccess={order => { rememberOrder(order.id); setLastOrder(order); setCart([]); setPromoCode(''); void refresh(); go('/success'); }}/>}
      {page === '/success' && <section className="page-section"><div className="panel success"><div className="success-icon"><Icon name="check" size={30}/></div>
        <h2>Đã ghi nhận đơn hàng</h2><p>{lastOrder ? 'Mã đơn #' + lastOrder.id + ' · ' + money(lastOrder.total) : 'Cảm ơn bạn đã mua sắm.'}</p>
        <div className="actions success-actions"><a className="secondary" href="#/orders">Theo dõi đơn hàng</a><button className="primary" onClick={home}>Tiếp tục mua sắm</button></div></div></section>}
      {page === '/orders' && <MyOrders/>}
      {page === '/account' && <AccountPreview/>}
      {page === '/admin' && <Admin products={products} onRefresh={refresh}/>}
      {!['/', '/cart', '/checkout', '/success', '/admin', '/orders', '/account', '/saved', '/offers'].includes(page) && !page.startsWith('/product/') && !page.startsWith('/catalog') &&
        <Empty text="Không tìm thấy trang." home={home}/>}
    </main>
    <footer><div className="shell footer-inner"><Brand/><span>NEUSHOP · Campus Store</span><a href="#/admin">Quản trị</a></div></footer>
    {notice && <div className="toast" role="status"><Icon name="check" size={18}/>{notice}</div>}
  </>;
}
function Breadcrumb({ page, product, category }: { page: string; product?: Product; category: Category | 'ALL' }) {
  const isCatalog = page.startsWith('/catalog');
  const type = product?.type || (isCatalog ? category : 'ALL');
  const names: Record<string, string> = { '/cart': 'Giỏ hàng', '/checkout': 'Đặt hàng', '/success': 'Hoàn tất', '/saved': 'Đã lưu', '/offers': 'Ưu đãi', '/orders': 'Đơn hàng', '/account': 'Tài khoản', '/admin': 'Quản trị' };
  return <nav className="breadcrumbs" aria-label="Đường dẫn">
    <a href="#/">Trang chủ</a><span aria-hidden="true">/</span>
    {(isCatalog || product) ? <>
      <a href="#/catalog">Sản phẩm</a>
      {type !== 'ALL' && <><span aria-hidden="true">/</span><a href={'#/catalog/' + type}>{categoryName(type)}</a></>}
      {product && <><span aria-hidden="true">/</span><strong aria-current="page">{product.name}</strong></>}
      {isCatalog && type === 'ALL' && <span className="sr-only" aria-current="page">Sản phẩm</span>}
    </> : <strong aria-current="page">{names[page] || 'Trang'}</strong>}
  </nav>;
}
function Empty({ text, home }: { text: string; home: () => void }) {
  return <div className="empty"><p>{text}</p><button className="secondary" onClick={home}>Về trang chủ</button></div>;
}
function Quantity({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return <div className="quantity"><button onClick={() => onChange(value - 1)} aria-label="Giảm số lượng"><Icon name="minus" size={16}/></button>
    <span>{value}</span><button onClick={() => onChange(value + 1)} disabled={value >= 100} aria-label="Tăng số lượng"><Icon name="plus" size={16}/></button></div>;
}
function ProductDetail({ product: p, add }: { product: Product; add: (id: number, quantity: number) => void }) {
  const [qty, setQty] = useState(1);
  return <section className="page-section"><a className="back" href="#/"><Icon name="back" size={18}/> Danh sách sản phẩm</a>
    <div className="detail panel"><Artwork product={p} large/><div><div className="kicker">{categoryName(p.type)}</div>
      <h2>{p.name}</h2><div className="detail-price">{money(p.price)}</div><p>{p.desc}</p>
      <dl><div><dt>Kích thước</dt><dd>{p.size}</dd></div><div><dt>Người bán</dt><dd>{p.seller}</dd></div>
      <div><dt>Tình trạng</dt><dd>{p.condition}</dd></div>
      <div><dt>Tồn kho</dt><dd>{p.stock > 0 ? p.stock + ' sản phẩm' : 'Hết hàng'}</dd></div></dl>
      <div className="actions"><Quantity value={qty} onChange={n => setQty(Math.max(1, Math.min(p.stock, n)))}/>
        <button className="primary" disabled={!p.stock} onClick={() => add(p.id, qty)}><Icon name="bag"/> {p.stock ? 'Thêm vào giỏ' : 'Hết hàng'}</button></div>
    </div></div></section>;
}
function Checkout({ lines, total, offers, promoCode, onPromoChange, onSuccess }: {
  lines: CartItem[]; total: number; offers: Promotion[]; promoCode: string;
  onPromoChange: (code: string) => void; onSuccess: (o: Order) => void
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const selectedOffer = offers.find(o => o.code === promoCode.trim().toUpperCase());
  const discount = selectedOffer ? Math.floor(total * selectedOffer.percent / 100) : 0;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const data = new FormData(event.currentTarget);
    try {
      const order = await api<Order>('/orders', { method: 'POST', body: JSON.stringify({
        customer: { name: data.get('name'), phone: data.get('phone'), point: data.get('point'), note: data.get('note') },
        payment: data.get('payment'), items: lines, promoCode
      }) });
      onSuccess(order);
    } catch (e) { setError(e instanceof Error ? e.message : 'Không thể đặt hàng.'); }
    finally { setBusy(false); }
  }
  return <section className="page-section"><a className="back" href="#/cart"><Icon name="back" size={18}/> Giỏ hàng</a>
    <div className="kicker">CHECKOUT</div><h2>Thông tin đặt hàng</h2>
    {!lines.length ? <p className="empty">Giỏ hàng trống. <a href="#/">Về trang chủ</a></p> :
      <div className="two-col"><form className="panel form" onSubmit={submit}>
        <label>Họ tên<input name="name" required/></label><label>Số điện thoại<input name="phone" type="tel" required/></label>
        <label>Điểm nhận hàng<input name="point" placeholder="Ví dụ: 207 Giải Phóng" required/></label>
        <label>Ghi chú<textarea name="note" rows={3}/></label>
        <label>Phương thức thanh toán<select name="payment"><option value="cod">Tiền mặt khi nhận</option><option value="transfer">Chuyển khoản</option></select></label>
        <label>Mã ưu đãi (không bắt buộc)<input value={promoCode} onChange={e => onPromoChange(e.target.value.toUpperCase())} placeholder="CAMPUS10"/></label>
        {promoCode && !selectedOffer && <small className="error">Mã ưu đãi chưa hợp lệ.</small>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy || Boolean(promoCode && !selectedOffer)}>{busy ? 'Đang gửi...' : 'Xác nhận đặt hàng'}</button>
      </form><div className="panel summary"><h3>Đơn hàng</h3>
        <div className="summary-line"><span>Tạm tính</span><span>{money(total)}</span></div>
        {discount > 0 && <div className="summary-line"><span>Ưu đãi {selectedOffer?.code}</span><span>−{money(discount)}</span></div>}
        <div className="summary-total"><span>Tổng cộng</span><strong>{money(total - discount)}</strong></div>
        <p>Thanh toán được ghi nhận theo lựa chọn. Ứng dụng chưa xử lý giao dịch trực tuyến.</p></div></div>}
  </section>;
}
function formatDate(value: string) {
  return new Date(value).toLocaleString('vi-VN');
}
function MyOrders() {
  const [orders, setOrders] = useState<OrderProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      try {
        const ids: number[] = JSON.parse(localStorage.getItem('neushop-order-ids') || '[]');
        const results = await Promise.all(ids.filter(Number.isSafeInteger).map(id =>
          api<OrderProgress>('/orders/' + id + '/progress')));
        if (active) setOrders(results);
      } catch { if (active) setError('Không tải được trạng thái đơn hàng.'); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [revision]);
  return <section className="page-section"><div className="kicker">ORDER TRACKING</div><h2>Đơn của tôi</h2>
    <p>Đơn hàng được lưu trên trình duyệt này.</p>
    <button className="secondary refresh-orders" onClick={() => setRevision(n => n + 1)}>Cập nhật trạng thái</button>
    {loading ? <p>Đang tải...</p> : error ? <p className="error" role="alert">{error}</p> :
      !orders.length ? <p className="empty">Bạn chưa có đơn hàng trên trình duyệt này.</p> :
      <div className="order-list">{orders.map(o => <article className="panel" key={o.id}>
        <div className="order-heading"><h3>Đơn #{o.id}</h3><span className="status-pill">{o.status}</span></div>
        <p>{formatDate(o.createdAt)}</p>
        <ol className="timeline">{(o.statusHistory || [{ status: o.status, at: o.createdAt }]).map((step, i) =>
          <li key={i}><strong>{step.status}</strong><small>{formatDate(step.at)}</small></li>)}</ol>
      </article>)}</div>}
  </section>;
}
type Draft = Omit<Product, 'id'>;
const blank: Draft = { name: '', type: 'TRANG_PHUC', price: 0, stock: 0, image: '', size: 'Free Size', seller: 'NEU Store', desc: '', condition: 'Mới 100%' };
function Admin({ products, onRefresh }: { products: Product[]; onRefresh: () => Promise<void> }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editing, setEditing] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [busyOrder, setBusyOrder] = useState<number | null>(null);
  const [stockId, setStockId] = useState<number | null>(null);
  const [delta, setDelta] = useState(1);
  const [stockBusy, setStockBusy] = useState(false);
  async function adjustStock(event: React.FormEvent) {
    event.preventDefault();
    if (stockId === null) return;
    setStockBusy(true); setMessage('');
    try {
      await api('/products/' + stockId + '/stock', { method: 'POST', body: JSON.stringify({ delta }) });
      setMessage('Đã điều chỉnh tồn kho.'); setStockId(null); await onRefresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Không thể điều chỉnh tồn kho.'); }
    finally { setStockBusy(false); }
  }
  useEffect(() => { api<Order[]>('/orders').then(setOrders).catch(() => setMessage('Không tải được đơn hàng.')); }, []);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    try {
      await api('/products' + (editing ? '/' + editing : ''), { method: editing ? 'PUT' : 'POST', body: JSON.stringify(draft) });
      setDraft(blank); setEditing(null); setMessage('Đã lưu sản phẩm.'); await onRefresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Không thể lưu.'); }
  }
  async function reviewOrder(id: number, status: string) {
    setBusyOrder(id); setMessage('');
    try {
      const updated = await api<Order>('/orders/' + id + '/status', { method: 'PUT', body: JSON.stringify({ status }) });
      setOrders(current => current.map(o => o.id === id ? updated : o));
      setMessage('Đã cập nhật trạng thái đơn #' + id);
      await onRefresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Không thể cập nhật đơn hàng.');
      api<Order[]>('/orders').then(setOrders).catch(() => {});
    } finally { setBusyOrder(null); }
  }
  async function remove(id: number) {
    if (!window.confirm('Xóa sản phẩm này?')) return;
    try { await api('/products/' + id, { method: 'DELETE' }); setMessage('Đã xóa sản phẩm.'); await onRefresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'Không thể xóa.'); }
  }
  return <section className="page-section"><div className="kicker">STORE MANAGEMENT</div><h2>Quản trị cửa hàng</h2>
    <p>Giao diện quản trị dành cho bản demo cục bộ.</p>
    <button className="secondary refresh-orders" onClick={() => document.getElementById('admin-orders')?.scrollIntoView({ behavior: 'smooth' })}>Đến quản lý đơn hàng</button>
    {message && <p className="notice-inline" role="status">{message}</p>}
    <p className="inventory-summary">Tồn thấp (1–5): {products.filter(p => p.stock > 0 && p.stock <= 5).length} · Hết hàng: {products.filter(p => !p.stock).length}</p>
    <div className="two-col"><div className="panel"><h3>Danh sách sản phẩm</h3>
      {products.map(p => <div className="admin-row" key={p.id}><div><strong>{p.name}</strong><small>{money(p.price)} · Tồn {p.stock}</small></div>
        <button className="secondary stock-action" onClick={() => { setStockId(p.id); setDelta(1); }}>Tồn kho</button>
        <button className="icon-button" aria-label="Sửa" onClick={() => { const { id, ...rest } = p; setEditing(id); setDraft(rest); }}><Icon name="edit"/></button>
        <button className="icon-button" aria-label="Xóa" onClick={() => void remove(p.id)}><Icon name="trash"/></button></div>)}
      {stockId !== null && <form className="stock-form form" onSubmit={adjustStock}>
        <h3>Điều chỉnh tồn · {products.find(p => p.id === stockId)?.name}</h3>
        <label>Số lượng thay đổi (dương để nhập, âm để giảm)<input type="number" required step="1" value={delta} onChange={e => setDelta(Number(e.target.value))}/></label>
        <div className="actions"><button className="primary" disabled={stockBusy || !delta}>Lưu tồn kho</button>
        <button type="button" className="secondary" onClick={() => setStockId(null)}>Hủy</button></div>
      </form>}
    </div><form className="panel form" onSubmit={save}><h3>{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h3>
      <label>Tên<input required value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })}/></label>
      <label>Danh mục<select value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value as Category })}>
        {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
      <label>Giá (VND)<input type="number" min="0" required value={draft.price} onChange={e => setDraft({ ...draft, price: Number(e.target.value) })}/></label>
      {!editing && <label>Tồn kho ban đầu<input type="number" min="0" max="1000000" step="1" required value={draft.stock} onChange={e => setDraft({ ...draft, stock: Number(e.target.value) })}/></label>}
      <label>Kích thước<input value={draft.size} onChange={e => setDraft({ ...draft, size: e.target.value })}/></label>
      <label>Mô tả<textarea value={draft.desc} onChange={e => setDraft({ ...draft, desc: e.target.value })}/></label>
      <div className="actions"><button className="primary">Lưu</button>{editing && <button type="button" className="secondary" onClick={() => { setEditing(null); setDraft(blank); }}>Hủy</button>}</div>
    </form></div><div className="panel orders" id="admin-orders"><h3>Quản lý đơn hàng</h3>{!orders.length ? <p>Chưa có đơn hàng.</p> :
      <div className="order-list">{orders.map(o => <article className="order-entry" key={o.id}>
        <div className="order-heading"><strong>#{o.id} · {o.customer.name}</strong><span className="status-pill">{o.status}</span></div>
        <p>{formatDate(o.createdAt)} · {money(o.total)} · {o.payment === 'cod' ? 'COD' : 'Chuyển khoản'}</p>
        <p>{o.customer.phone} · {o.customer.point}</p>
        <ul>{o.items.map(item => <li key={item.id}>{item.name} × {item.quantity}</li>)}</ul>
        {o.status === 'Chờ xác nhận' && <div className="actions">
          <button className="primary" disabled={busyOrder !== null} onClick={() => void reviewOrder(o.id, 'Đã xác nhận')}>Xác nhận đơn</button>
          <button className="secondary" disabled={busyOrder !== null} onClick={() => void reviewOrder(o.id, 'Đã từ chối')}>Từ chối đơn</button>
        </div>}
      </article>)}</div>}</div>
  </section>;
}
createRoot(document.getElementById('root')!).render(<App/>);
