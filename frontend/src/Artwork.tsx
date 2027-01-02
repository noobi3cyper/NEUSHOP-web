import type { Product } from './types';
export function Artwork({ product, large = false }: { product: Product; large?: boolean }) {
  const name = product.name.toLowerCase();
  const isBag = /túi|tote/.test(name);
  const isBook = /sổ|book/.test(name);
  const isCup = /ly|bình|cốc/.test(name);
  const isBear = /gấu/.test(name);
  const isStrap = /dây|thẻ/.test(name);
  const dark = product.type === 'TRANG_PHUC';
  const accent = dark ? '#d6e6ff' : '#f8e3ba';
  const fill = dark ? '#2455a6' : '#e7b66e';
  return <div className={'artwork ' + (dark ? 'art-blue' : 'art-warm') + (large ? ' art-large' : '')}>
    <svg viewBox="0 0 320 220" role="img" aria-label={product.name}>
      <ellipse cx="160" cy="192" rx="91" ry="12" fill="#102b54" opacity=".09"/>
      {isBag ? <g stroke="#b78343" strokeWidth="3" strokeLinejoin="round">
        <path d="M113 94 C106 26 211 26 207 94" fill="none" strokeWidth="12"/>
        <path d="M94 81 L226 81 237 184 Q160 198 83 184Z" fill={fill}/>
        <path d="M100 91 L220 91 M108 102 L100 173 M211 102 L220 173" fill="none" opacity=".6"/>
        <rect x="124" y="115" width="72" height="38" rx="5" fill={accent}/>
        <text x="160" y="140" textAnchor="middle" fill="#80592c" stroke="none" fontWeight="800" fontSize="21">NEU</text>
      </g> : isBook ? <g transform="rotate(-8 160 112)">
        <rect x="107" y="38" width="113" height="150" rx="7" fill="#c39554"/>
        <rect x="100" y="32" width="113" height="150" rx="7" fill={fill}/>
        <path d="M115 33 V181" stroke="#b78343" strokeWidth="4"/>
        <rect x="132" y="68" width="62" height="40" rx="4" fill={accent}/>
        <text x="163" y="94" textAnchor="middle" fill="#80592c" fontWeight="800" fontSize="19">NEU</text>
      </g> : isCup ? <g>
        <path d="M204 75 C260 67 254 136 206 137" fill="none" stroke="#b78343" strokeWidth="13"/>
        <path d="M103 64 L211 64 205 164 Q159 185 110 164Z" fill={fill} stroke="#b78343" strokeWidth="3"/>
        <ellipse cx="157" cy="64" rx="54" ry="13" fill={accent} stroke="#b78343" strokeWidth="3"/>
        <text x="158" y="123" textAnchor="middle" fill="#80592c" fontWeight="800" fontSize="22">NEU</text>
      </g> : isBear ? <g fill={fill} stroke="#b78343" strokeWidth="3">
        <circle cx="118" cy="57" r="19"/><circle cx="202" cy="57" r="19"/>
        <ellipse cx="160" cy="143" rx="51" ry="43"/>
        <ellipse cx="107" cy="136" rx="19" ry="28"/><ellipse cx="213" cy="136" rx="19" ry="28"/>
        <circle cx="160" cy="79" r="48"/><ellipse cx="160" cy="91" rx="20" ry="14" fill={accent}/>
        <circle cx="143" cy="74" r="4" fill="#654321"/><circle cx="177" cy="74" r="4" fill="#654321"/>
        <path d="M154 87 L166 87 160 94Z" fill="#654321"/>
        <path d="M126 123 L160 136 194 123 188 159 132 159Z" fill="#2455a6"/>
      </g> : isStrap ? <g>
        <path d="M133 119 C78 36 126 24 160 24 C194 24 242 36 187 119" fill="none" stroke="#2455a6" strokeWidth="14"/>
        <rect x="150" y="103" width="20" height="19" rx="4" fill="#899bb5"/>
        <rect x="117" y="119" width="86" height="62" rx="8" fill="#2455a6"/>
        <rect x="126" y="128" width="68" height="42" rx="4" fill="#d6e6ff"/>
        <text x="160" y="155" textAnchor="middle" fill="#2455a6" fontWeight="800" fontSize="18">NEU</text>
      </g> : <g stroke="#183e7e" strokeWidth="3" strokeLinejoin="round">
        <path d="M122 39 L88 53 61 91 91 111 105 91 102 181 Q160 192 218 181 L215 91 229 111 259 91 232 53 198 39 Q160 60 122 39Z" fill="#2455a6"/>
        <path d="M122 39 Q160 82 198 39 L189 35 Q160 54 131 35Z" fill="#183e7e"/>
        <path d="M108 173 Q160 183 212 173" fill="none" opacity=".6"/>
        <path d="M68 88 L94 105 M226 105 L252 88" stroke="#d6e6ff" strokeWidth="4"/>
        <rect x="167" y="77" width="34" height="23" rx="3" fill="#d6e6ff" stroke="none"/>
        <text x="184" y="93" textAnchor="middle" fill="#2455a6" stroke="none" fontWeight="900" fontSize="12">NEU</text>
      </g>}
    </svg>
  </div>;
}
