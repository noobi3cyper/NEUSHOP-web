import { useState } from 'react';
import { Icon } from './Icons';

export function AccountPreview({ displayName, onNameChange }: { displayName: string; onNameChange: (name: string) => void }) {
  const [name, setName] = useState(displayName);
  const [saved, setSaved] = useState(false);
  return <section className="profile-page page-section">
    <aside className="profile-sidebar panel">
      <div className="profile-avatar">MA</div><strong>{displayName}</strong><small>Hồ sơ xem thử</small>
      <a className="active" href="#/account">Thông tin tài khoản</a>
      <a href="#/orders">Đơn hàng</a><a href="#/offers">Ưu đãi</a><a href="#/saved">Sản phẩm đã lưu</a>
    </aside>
    <div className="panel profile-content"><div className="kicker">ACCOUNT PROFILE</div>
      <h2>Thông tin tài khoản</h2><p>Chỉnh sửa thông tin hiển thị trong bản xem thử.</p>
      <form className="form" onSubmit={e => { e.preventDefault(); onNameChange(name); setSaved(true); }}>
        <label>Họ và tên<input value={name} onChange={e => { setName(e.target.value); setSaved(false); }} required/></label>
        <label>Email<input readOnly placeholder="ban@neu.edu.vn"/></label>
        <button className="primary">Lưu bản xem thử</button>
      </form>
      {saved && <p role="status">Đã cập nhật bản xem thử trên màn hình này.</p>}
    </div>
  </section>;
}
