import { Icon } from './Icons';
export function Hero({ onExplore }: { onExplore: () => void }) {
  return <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow"><span className="eyebrow-line"/> NEU CAMPUS COLLECTION</div>
      <h1>Chất riêng<br/>của sinh viên<span>.</span></h1>
      <p>Khám phá những món đồ mang dấu ấn NEU, từ trang phục đến phụ kiện và quà lưu niệm.</p>
      <button className="hero-button" onClick={onExplore}>Khám phá sản phẩm <Icon name="arrow" size={19}/></button>
    </div>
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 460 310">
        <defs>
          <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#85a8eb" opacity=".45"/></pattern>
          <linearGradient id="tote" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#ffdf9d"/><stop offset="1" stopColor="#eaa84d"/></linearGradient>
        </defs>
        <circle cx="256" cy="157" r="130" fill="#315ca3"/>
        <circle cx="256" cy="157" r="115" fill="none" stroke="#7194d3" strokeWidth="1" strokeDasharray="4 6"/>
        <rect x="20" y="25" width="100" height="100" fill="url(#dots)"/>
        <path d="M333 253l61-29 26 47-61 27z" fill="#f5aa50"/>
        <g transform="rotate(10 257 154)">
          <ellipse cx="255" cy="273" rx="100" ry="12" fill="#102756" opacity=".35"/>
          <path d="M207 106 C184 10 310 10 304 106" fill="none" stroke="#c78234" strokeWidth="14"/>
          <path d="M208 106 C188 20 306 18 303 106" fill="none" stroke="#f6c475" strokeWidth="8"/>
          <path d="M175 95 L330 95 344 248 Q255 274 164 248Z" fill="url(#tote)" stroke="#c78234" strokeWidth="3"/>
          <path d="M179 106h147 M184 116l-9 121 M322 116l11 120" stroke="#c78234" fill="none" strokeWidth="3" opacity=".7"/>
          <rect x="206" y="142" width="94" height="61" rx="7" fill="#fff0ce"/>
          <text x="253" y="172" fontSize="28" textAnchor="middle" fontWeight="900" fill="#173a77">NEU</text>
          <text x="253" y="190" fontSize="9" textAnchor="middle" fontWeight="700" letterSpacing="2" fill="#173a77">CAMPUS</text>
        </g>
        <g transform="rotate(-12 99 215)">
          <rect x="56" y="184" width="91" height="55" rx="9" fill="#e2ecff"/>
          <rect x="63" y="191" width="25" height="40" rx="4" fill="#507ac2"/>
          <path d="M96 199h39 M96 209h30 M96 219h34" stroke="#7894bf" strokeWidth="3" strokeLinecap="round"/>
        </g>
        <path d="M371 52v22 M360 63h22 M143 145v14 M136 152h14" stroke="#ffd18a" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    </div>
  </section>;
}
