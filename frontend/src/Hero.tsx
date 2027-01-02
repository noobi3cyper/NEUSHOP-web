import { useState } from 'react';
import { Icon } from './Icons';

function CollabArt() {
  return <svg className="collab-art" viewBox="0 0 550 330" aria-hidden="true">
    <defs>
      <linearGradient id="fabric" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#fff9ea"/><stop offset=".55" stopColor="#e7dbbd"/><stop offset="1" stopColor="#bca987"/>
      </linearGradient>
      <linearGradient id="denim" x1="0" x2="1" y1="0" y2="1">
        <stop stopColor="#45629c"/><stop offset="1" stopColor="#142c59"/>
      </linearGradient>
      <filter id="garment-shadow" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="5" dy="12" stdDeviation="10" floodColor="#182742" floodOpacity=".3"/>
      </filter>
    </defs>
    <g opacity=".26" fill="none" stroke="#fff6df">
      <circle cx="305" cy="163" r="150"/><circle cx="305" cy="163" r="132"/>
      <path d="M55 280L510 40 M65 300L530 54 M80 320L540 76"/>
    </g>
    <g transform="translate(18 30) rotate(-13 158 145)" filter="url(#garment-shadow)">
      <path d="M110 46L70 61 39 111 76 135 94 111 89 227Q157 241 225 227L220 111 239 135 277 111 246 61 204 46Q158 73 110 46Z" fill="url(#denim)" stroke="#18315a" strokeWidth="3"/>
      <path d="M110 46Q157 94 204 46L194 42Q157 66 120 42Z" fill="#152b52"/>
      <path d="M96 215Q157 229 220 215" stroke="#7690bd" fill="none" strokeWidth="2"/>
      <text x="157" y="126" textAnchor="middle" fill="#eef3ff" fontSize="26" fontWeight="900" letterSpacing="3">207</text>
    </g>
    <g transform="translate(235 40) rotate(12 140 130)" filter="url(#garment-shadow)">
      <path d="M94 36L57 52 25 104 64 128 83 102 78 220Q143 234 208 220L204 102 224 128 263 104 230 52 191 36Q142 66 94 36Z" fill="url(#fabric)" stroke="#c8b999" strokeWidth="3"/>
      <path d="M94 36Q142 84 191 36L180 32Q142 55 105 32Z" fill="#bbab8a"/>
      <path d="M85 209Q143 223 201 209" fill="none" stroke="#bfae8f" strokeWidth="2"/>
      <rect x="151" y="80" width="36" height="24" rx="3" fill="#294577"/>
      <text x="169" y="97" textAnchor="middle" fill="#fff5dc" fontSize="12" fontWeight="900">NEU</text>
    </g>
    <text x="470" y="310" textAnchor="end" fill="#f9eed9" fontSize="10" letterSpacing="3" fontWeight="700">STUDIO 207 / 01</text>
  </svg>;
}

export function Hero({ onExplore, onOffers }: { onExplore: () => void; onOffers: () => void }) {
  const [slide, setSlide] = useState(0);
  const move = (step: number) => setSlide(n => (n + step + 3) % 3);
  return <section className={'hero campaign-hero campaign-' + ['collab', 'campus', 'offers'][slide]} aria-label="Giới thiệu và ưu đãi" aria-roledescription="carousel">
    {slide === 1 && <>
      <div className="hero-copy">
        <div className="eyebrow"><span className="campus-dot"/> NEU CAMPUS STORE</div>
        <h1>Mang chất NEU<br/>mỗi ngày.</h1>
        <p>Trang phục, phụ kiện và quà lưu niệm cho những ngày ở giảng đường.</p>
        <button className="hero-button" onClick={onExplore}>Khám phá sản phẩm <Icon name="arrow" size={19}/></button>
      </div>
      <div className="photo-credit"><a href="https://commons.wikimedia.org/wiki/File:NEU-toanhathekynhintutrencao.jpg" target="_blank" rel="noreferrer">Ảnh Tòa nhà Thế kỷ · Linhduong100</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></div>
    </>}
    {slide === 0 && <>
      <div className="hero-copy">
        <div className="eyebrow">CAMPUS COLLAB · BỘ SƯU TẬP Ý TƯỞNG</div>
        <h1>NEU ×<br/>Studio 207</h1>
        <p>Phong cách đường phố gặp tinh thần giảng đường. Khám phá bộ sưu tập hợp tác minh họa.</p>
        <button className="hero-button" onClick={onExplore}>Xem sản phẩm <Icon name="arrow" size={19}/></button>
      </div>
      <CollabArt/>
    </>}
    {slide === 2 && <>
      <div className="hero-copy">
        <div className="eyebrow">CAMPUS OFFERS · ƯU ĐÃI</div>
        <h1>Giảm đến 15%</h1>
        <p>Chọn mã ưu đãi dành cho cộng đồng sinh viên và bộ sưu tập Studio 207.</p>
        <button className="hero-button" onClick={onOffers}>Xem ưu đãi <Icon name="arrow" size={19}/></button>
      </div>
      <div className="offer-art" aria-hidden="true"><span>NEU CAMPUS</span><strong>−15%</strong><small>STUDIO 207 COLLAB</small></div>
    </>}
    <div className="slide-controls" aria-label="Điều khiển slide">
      <button onClick={() => move(-1)} aria-label="Slide trước"><Icon name="back" size={17}/></button>
      {[0, 1, 2].map(i => <button key={i} className={'slide-dot ' + (slide === i ? 'current' : '')}
        onClick={() => setSlide(i)} aria-label={'Slide ' + (i + 1)} aria-current={slide === i ? 'true' : undefined}/>)}
      <button onClick={() => move(1)} aria-label="Slide tiếp"><Icon name="arrow" size={17}/></button>
      <span className="slide-count" aria-live="polite">0{slide + 1} / 03</span>
    </div>
  </section>;
}
