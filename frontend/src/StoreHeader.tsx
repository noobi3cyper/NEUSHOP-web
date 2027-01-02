import { useEffect, useRef, useState } from 'react';
import { Artwork } from './Artwork';
import { Brand, Icon } from './Icons';
import { categories, categoryName, money } from './types';
import type { Category, Product } from './types';

export function normalizeSearch(value: string) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
}
export function matchesProduct(p: Product, term: string) {
  return normalizeSearch(p.name + ' ' + p.desc + ' ' + categoryName(p.type)).includes(normalizeSearch(term));
}
export function ProductThumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  const image = product.image;
  return <span className="product-thumb">{image && !failed && /^https?:\/\//i.test(image) && !image.includes('placehold.co')
    ? <img src={image} alt="" loading="lazy" onError={() => setFailed(true)}/>
    : <Artwork product={product}/>}</span>;
}
const announcements = [
  'Ưu đãi sinh viên · Giảm 10% với CAMPUS10',
  'Studio 207 Collab · Giảm 15% với STUDIO15',
  'Khám phá trang phục và phụ kiện mang dấu ấn NEU'
];
const groups: Record<Category, { label: string; term: string }[]> = {
  TRANG_PHUC: [{ label: 'Áo khoác', term: 'bomber' }, { label: 'Áo thun', term: 'phông' }],
  PHU_KIEN: [{ label: 'Túi xách', term: 'tote' }, { label: 'Dây đeo thẻ', term: 'dây' }, { label: 'Sổ tay', term: 'sổ' }],
  DO_LUU_NIEM: [{ label: 'Gấu bông', term: 'gấu' }, { label: 'Ly sứ', term: 'ly' }, { label: 'Bình giữ nhiệt', term: 'bình' }]
};
function readHistory(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem('neushop-search-history') || '[]');
    return Array.isArray(data) ? data.filter((v): v is string => typeof v === 'string').slice(0, 5) : [];
  } catch { return []; }
}
type Props = {
  page: string; category: Category | 'ALL'; products: Product[]; trending: number[]; cartCount: number; savedCount: number;
  openCatalog: (category?: Category | 'ALL', term?: string) => void;
};
export function StoreHeader({ page, category, products, trending, cartCount, savedCount, openCatalog }: Props) {
  const [barVisible, setBarVisible] = useState(true);
  const [announcement, setAnnouncement] = useState(0);
  const [menu, setMenu] = useState<Category | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [history, setHistory] = useState<string[]>(readHistory);
  const headerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!barVisible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setAnnouncement(n => (n + 1) % announcements.length), 7000);
    return () => window.clearInterval(timer);
  }, [barVisible]);
  useEffect(() => { setMenu(null); setDrawer(false); setSearchOpen(false); }, [page]);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!headerRef.current?.contains(e.target as Node)) { setMenu(null); setDrawer(false); }
      if (!searchRef.current?.contains(e.target as Node)) setSearchOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') { setMenu(null); setDrawer(false); setSearchOpen(false); }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  function rememberSearch(value: string) {
    const clean = value.trim();
    if (clean) {
      const next = [clean, ...history.filter(h => normalizeSearch(h) !== normalizeSearch(clean))].slice(0, 5);
      setHistory(next);
      try { localStorage.setItem('neushop-search-history', JSON.stringify(next)); } catch { /* Storage unavailable. */ }
    }
    return clean;
  }
  function search(value: string) {
    const clean = rememberSearch(value);
    setTerm(clean); setSearchOpen(false); setMenu(null); openCatalog('ALL', clean);
  }
  function browse(type: Category | 'ALL', value = '') {
    setMenu(null); setDrawer(false); setSearchOpen(false); setTerm('');
    openCatalog(type, value);
  }
  const popular = trending.flatMap(id => { const p = products.find(item => item.id === id); return p ? [p] : []; });
  const results = term.trim() ? products.filter(p => matchesProduct(p, term)).slice(0, 5)
    : (popular.length ? popular : products).slice(0, 4);
  const featured = products.find(p => p.type === menu && /^https?:\/\//i.test(p.image) && !p.image.includes('placehold.co'))
    || products.find(p => p.type === menu);
  return <>
    {barVisible && <div className="utility-bar"><div className="shell utility-inner">
      <span>{announcements[announcement]}</span><button onClick={() => setBarVisible(false)} aria-label="Đóng thông báo"><Icon name="close" size={16}/></button>
    </div></div>}
    <header className="store-header" ref={headerRef} onMouseLeave={() => setMenu(null)} onBlur={e => {
      if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) { setMenu(null); setDrawer(false); }
    }}>
      <div className="shell store-main-row">
        <button className="mobile-menu-button" onClick={() => setDrawer(!drawer)} aria-label="Mở danh mục" aria-expanded={drawer}><Icon name="menu"/></button>
        <a href="#/" aria-label="NEUSHOP trang chủ"><Brand/></a>
        <div className="instant-search" ref={searchRef} onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setSearchOpen(false);
        }}>
          <form onSubmit={e => { e.preventDefault(); search(term); }}>
            <Icon name="search"/><input value={term} onChange={e => { setTerm(e.target.value); setSearchOpen(true); }}
              onFocus={() => { setSearchOpen(true); setMenu(null); }} placeholder="Tìm áo, túi, phụ kiện NEU..." aria-label="Tìm sản phẩm"/>
            <button type="submit" aria-label="Xem kết quả tìm kiếm"><Icon name="arrow" size={18}/></button>
          </form>
          {searchOpen && <div className="search-dropdown">
            {!term && history.length > 0 && <div className="search-history"><div className="dropdown-heading">Tìm gần đây
              <button onClick={() => { setHistory([]); try { localStorage.removeItem('neushop-search-history'); } catch { /* Storage unavailable. */ } }}>Xóa</button></div>
              <div className="history-chips">{history.map(h => <button key={h} onClick={() => search(h)}>{h}</button>)}</div></div>}
            <div className="dropdown-heading">{term ? 'Sản phẩm phù hợp' : popular.length ? 'Phổ biến 30 ngày qua' : 'Gợi ý nổi bật'}</div>
            {results.map(p => <a className="search-result" key={p.id} href={'#/product/' + p.id} onClick={() => { rememberSearch(term); setSearchOpen(false); setTerm(''); }}>
              <ProductThumb product={p}/><span><strong>{p.name}</strong><small>{money(p.price)}</small></span>
            </a>)}
            {!results.length && <p className="search-empty">Không tìm thấy sản phẩm.</p>}
            {term.trim() && <button className="all-results" onClick={() => search(term)}>Xem tất cả kết quả <Icon name="arrow" size={16}/></button>}
          </div>}
        </div>
        <div className="header-actions">
          <a href="#/account" aria-label="Tài khoản" title="Tài khoản" className={page === '/account' ? 'active' : ''}><Icon name="user"/></a>
          <a href="#/saved" aria-label={'Đã lưu ' + savedCount} title="Đã lưu" className={page === '/saved' ? 'active' : ''}><Icon name="heart"/>{savedCount > 0 && <b>{savedCount}</b>}</a>
          <a href="#/cart" aria-label={'Giỏ hàng ' + cartCount} title="Giỏ hàng" className={page === '/cart' ? 'active' : ''}><Icon name="bag"/><b>{cartCount}</b></a>
        </div>
      </div>
      <div className="store-nav-wrap">
        <nav className="shell store-nav" aria-label="Điều hướng chính">
          <a href="#/" onMouseEnter={() => setMenu(null)} onClick={() => setMenu(null)} className={page === '/' ? 'active' : ''}>Trang chủ</a>
          {categories.map(c => <button key={c.value} className={menu === c.value || ((page.startsWith('/catalog') || page.startsWith('/product/')) && category === c.value) ? 'active' : ''}
            aria-expanded={menu === c.value} onMouseEnter={() => { setMenu(c.value); setSearchOpen(false); }}
            onClick={() => setMenu(c.value)}>{c.label}<Icon name="down" size={14}/></button>)}
          <a href="#/offers" onMouseEnter={() => setMenu(null)} className={page === '/offers' ? 'active' : ''}>Ưu đãi</a>
          <a href="#/orders" onMouseEnter={() => setMenu(null)} className={page === '/orders' ? 'active' : ''}>Đơn hàng</a>
        </nav>
      </div>
      {menu && <div className="mega-menu"><div className="shell mega-inner">
        <div><div className="kicker">DANH MỤC</div><h3>{categoryName(menu)}</h3>
          <button onClick={() => browse(menu)}>Xem tất cả <Icon name="arrow" size={16}/></button></div>
        <div className="mega-links"><strong>Khám phá</strong>
          {groups[menu].filter(g => products.some(p => p.type === menu && matchesProduct(p, g.term))).map(g =>
            <button key={g.term} onClick={() => browse(menu, g.term)}>{g.label}</button>)}
          <button onClick={() => browse('ALL')}>Tất cả sản phẩm</button>
        </div>
        {featured && <a className="mega-feature" href={'#/product/' + featured.id} onClick={() => setMenu(null)}>
          <ProductThumb product={featured}/><span><small>BỘ SƯU TẬP NỔI BẬT</small><strong>{featured.name}</strong><small>{money(featured.price)}</small></span>
        </a>}
        <button className="mega-close" onClick={() => setMenu(null)} aria-label="Đóng danh mục"><Icon name="close"/></button>
      </div></div>}
      {drawer && <div className="mobile-drawer">
        <a href="#/" onClick={() => setDrawer(false)}>Trang chủ</a>
        <button onClick={() => browse('ALL')}>Tất cả sản phẩm</button>
        {categories.map(c => <button key={c.value} onClick={() => browse(c.value)}>{c.label}</button>)}
        <a href="#/offers" onClick={() => setDrawer(false)}>Ưu đãi</a>
        <a href="#/orders" onClick={() => setDrawer(false)}>Đơn hàng</a>
        <a href="#/admin" onClick={() => setDrawer(false)}>Quản trị</a>
      </div>}
    </header>
    <nav className="mobile-bottom" aria-label="Điều hướng nhanh">
      <a href="#/" className={page === '/' ? 'active' : ''}><Icon name="home"/>Trang chủ</a>
      <button className={page.startsWith('/catalog') ? 'active' : ''} onClick={() => browse('ALL')}><Icon name="grid"/>Danh mục</button>
      <a href="#/saved" className={page === '/saved' ? 'active' : ''}><Icon name="heart"/>Đã lưu</a>
      <a href="#/cart" className={page === '/cart' ? 'active' : ''}><Icon name="bag"/>Giỏ hàng</a>
    </nav>
  </>;
}
