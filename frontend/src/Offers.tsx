import { Icon } from './Icons';
import type { Promotion } from './types';

export function Offers({ offers, onSelect }: { offers: Promotion[]; onSelect: (code: string) => void }) {
  if (!offers.length) return null;
  return <section className="offers-section" id="campus-offers" aria-labelledby="offers-title">
    <div className="collection-heading"><div><div className="kicker">CAMPUS OFFERS</div>
      <h2 id="offers-title">Ưu đãi dành cho bạn</h2></div><p>Chọn mã và dùng khi đặt hàng.</p></div>
    <div className="offers-grid">{offers.map((offer, index) => <article className={'offer-card offer-card-' + index} key={offer.code}>
      <div className="offer-perforation" aria-hidden="true"/>
      <div className="offer-info"><small>{index === 1 ? 'STUDIO 207 COLLAB' : 'NEU CAMPUS'}</small>
        <h3>{offer.title}</h3><p>{offer.description}</p>
        <div className="offer-code"><span>{offer.code}</span>
          <button onClick={() => onSelect(offer.code)}>Chọn mã <Icon name="arrow" size={15}/></button></div>
      </div>
      <strong className="offer-percent">−{offer.percent}%</strong>
    </article>)}</div>
  </section>;
}
