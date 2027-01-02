import { useEffect, useState } from 'react';
import { Artwork } from './Artwork';
import { Icon } from './Icons';
import { api, money } from './types';
import type { Order, OrderProgress, Product } from './types';

const tabs = ['Tất cả', 'Chờ xác nhận', 'Đã xác nhận', 'Đã từ chối'];
type OrderSummary = Pick<Order, 'id' | 'items' | 'total'>;
function readSummaries(): OrderSummary[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem('neushop-order-summaries') || '[]');
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
export function OrdersPanel({ products }: { products: Product[] }) {
  const [orders, setOrders] = useState<OrderProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [tab, setTab] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [summaries] = useState(readSummaries);
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      try {
        const ids: number[] = JSON.parse(localStorage.getItem('neushop-order-ids') || '[]');
        const results = await Promise.all(ids.filter(Number.isSafeInteger).map(id => api<OrderProgress>('/orders/' + id + '/progress')));
        if (active) setOrders(results);
      } catch { if (active) setError('Không tải được trạng thái đơn hàng.'); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [revision]);
  const filtered = orders.filter(o => {
    const summary = summaries.find(s => s.id === o.id);
    return (tab === 'Tất cả' || o.status === tab) &&
      ('#' + o.id + ' ' + (summary?.items || []).map(i => i.name).join(' ')).toLowerCase().includes(query.trim().toLowerCase());
  });
  return <section className="orders-layout page-section">
    <aside className="profile-sidebar panel">
      <div className="profile-avatar">MA</div><strong>Đơn hàng của bạn</strong><small>Trên trình duyệt này</small>
      <a href="#/account">Thông tin tài khoản</a><a className="active" href="#/orders">Đơn hàng</a>
      <a href="#/offers">Ưu đãi</a><a href="#/saved">Sản phẩm đã lưu</a>
    </aside>
    <div className="orders-content panel">
      <div className="kicker">MY PURCHASES</div><h2>Đơn hàng</h2>
      <div className="order-tabs" aria-label="Lọc trạng thái">
        {tabs.map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <div className="order-search"><label className="search"><Icon name="search"/>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm theo mã đơn hoặc tên sản phẩm" aria-label="Tìm đơn hàng"/></label>
        <button className="secondary" onClick={() => setRevision(n => n + 1)}>Cập nhật</button></div>
      {loading ? <p>Đang tải...</p> : error ? <p className="error" role="alert">{error}</p> :
        !filtered.length ? <p className="empty">Không có đơn hàng phù hợp.</p> :
        <div className="purchase-list">{filtered.map(o => {
          const summary = summaries.find(s => s.id === o.id);
          return <article className="purchase-card" key={o.id}>
            <div className="order-heading"><strong>NEU Store · Đơn #{o.id}</strong><span className="status-pill">{o.status}</span></div>
            {summary?.items?.map(item => {
              const product = products.find(p => p.id === item.id);
              return <div className="purchase-item" key={item.id}>
                {product && <Artwork product={product}/>}
                <div><strong>{item.name}</strong><small>× {item.quantity}</small></div><span>{money(item.price)}</span>
              </div>;
            })}
            <div className="purchase-total"><span>{new Date(o.createdAt).toLocaleString('vi-VN')}</span>
              {summary && <strong>Thành tiền · {money(summary.total)}</strong>}</div>
            <details className="purchase-history"><summary>Lịch sử trạng thái</summary>
              <ol className="timeline">{(o.statusHistory || [{ status: o.status, at: o.createdAt }]).map((step, i) =>
                <li key={i}><strong>{step.status}</strong><small>{new Date(step.at).toLocaleString('vi-VN')}</small></li>)}</ol>
            </details>
          </article>;
        })}</div>}
    </div>
  </section>;
}
