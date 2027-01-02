import { Icon } from './Icons';

export function Hero({ onExplore }: { onExplore: () => void }) {
  return <section className="hero" aria-label="Bộ sưu tập NEU">
    <div className="hero-copy">
      <div className="eyebrow"><span className="campus-dot"/> NEU CAMPUS STORE</div>
      <h1>Mang chất NEU<br/>mỗi ngày.</h1>
      <p>Trang phục, phụ kiện và quà lưu niệm cho những ngày ở giảng đường.</p>
      <button className="hero-button" onClick={onExplore}>Khám phá sản phẩm <Icon name="arrow" size={19}/></button>
    </div>
    <div className="photo-credit">
      <a href="https://commons.wikimedia.org/wiki/File:NEU-toanhathekynhintutrencao.jpg" target="_blank" rel="noreferrer">Ảnh Tòa nhà Thế kỷ · Linhduong100</a>
      <span> · </span><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
    </div>
  </section>;
}
