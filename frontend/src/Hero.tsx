import { Icon } from './Icons';

function CampusArtwork() {
  return <svg viewBox="0 0 560 350" className="campus-illustration" aria-hidden="true">
    <defs>
      <pattern id="campus-grid" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M22 0H0V22" fill="none" stroke="#a9bce8" strokeWidth="1"/>
      </pattern>
      <pattern id="windows" width="20" height="23" patternUnits="userSpaceOnUse">
        <rect x="3" y="3" width="13" height="15" fill="#dce8ff" stroke="#3157aa" strokeWidth="1.4"/>
        <path d="M9.5 3v15" stroke="#7290ce" strokeWidth="1"/>
      </pattern>
      <pattern id="side-windows" width="14" height="23" patternUnits="userSpaceOnUse">
        <rect x="2" y="3" width="8" height="15" fill="#8fa8e3" stroke="#3157aa" strokeWidth="1"/>
      </pattern>
    </defs>
    <rect width="560" height="350" fill="url(#campus-grid)" opacity=".65"/>
    <circle cx="429" cy="68" r="31" fill="#ffc36f"/>
    <path d="M18 302H544 M35 313H525 M65 324H498" fill="none" stroke="#3157aa" strokeWidth="1.5"/>
    <g stroke="#254c9d" strokeWidth="2" strokeLinejoin="round">
      <path d="M52 191L198 168 198 290 52 302Z" fill="#c6d8fc"/>
      <path d="M59 197L192 176 192 280 59 292Z" fill="url(#windows)"/>
      <path d="M48 188L194 164 202 170 55 196Z" fill="#6688d3"/>
      <path d="M353 167L491 188 491 302 353 290Z" fill="#c6d8fc"/>
      <path d="M359 177L485 195 485 292 359 281Z" fill="url(#windows)"/>
      <path d="M349 165L489 185 498 192 354 173Z" fill="#6688d3"/>
      <path d="M198 85L319 66 319 287 198 296Z" fill="#e8efff"/>
      <path d="M319 66L356 83 356 289 319 287Z" fill="#9ab2e9"/>
      <path d="M205 94L312 77 312 252 205 260Z" fill="url(#windows)"/>
      <path d="M324 79L350 91 350 260 324 251Z" fill="url(#side-windows)"/>
      <path d="M191 82L316 61 362 79 319 70 196 91Z" fill="#6688d3"/>
      <path d="M206 264L312 256 312 287 206 295Z" fill="#c1d3fa"/>
      <path d="M229 272L286 268 286 289 229 294Z" fill="#5277c3"/>
      <path d="M257 270v22" fill="none"/>
      <path d="M190 264L320 253 359 261 321 263 193 274Z" fill="#f2f6ff"/>
      <path d="M223 300L297 294 312 300 218 307Z" fill="#9ab2e9"/>
      <path d="M214 308L310 300 324 306 209 315Z" fill="#dbe7ff"/>
    </g>
    <g fill="#3157aa" fontFamily="Segoe UI, sans-serif" fontWeight="800">
      <text x="245" y="82" fontSize="10" transform="rotate(-9 245 82)" fill="#183875">NEU</text>
    </g>
    <g stroke="#3157aa" strokeWidth="2" fill="#b8cdf4">
      <path d="M36 276v23 M21 279q15-32 30 0Z"/>
      <path d="M508 272v27 M490 277q18-37 36 0Z"/>
    </g>
    <path d="M73 67h19m-9-9v18 M463 119h14m-7-7v14" stroke="#3157aa" strokeWidth="2"/>
  </svg>;
}
export function Hero({ onExplore }: { onExplore: () => void }) {
  return <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow"><span className="campus-dot"/> NEU CAMPUS STORE</div>
      <h1>Chạm chất<br/><span>NEU.</span></h1>
      <p>Trang phục, phụ kiện và quà lưu niệm mang dấu ấn Đại học Kinh tế Quốc dân.</p>
      <button className="hero-button" onClick={onExplore}>Khám phá bộ sưu tập <Icon name="arrow" size={19}/></button>
    </div>
    <div className="hero-art">
      <CampusArtwork/>
      <div className="art-caption"><span>NEU / CAMPUS SERIES</span><span>01 — 03</span></div>
    </div>
  </section>;
}
