import { useState } from 'react';
import { Brand, Icon } from './Icons';

export function AccountPreview() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [notice, setNotice] = useState(false);
  const register = mode === 'register';
  function switchMode(next: 'login' | 'register') { setMode(next); setNotice(false); }
  return <section className="account-preview">
    <a className="back" href="#/"><Icon name="back" size={18}/> Trang chủ</a>
    <div className="account-layout">
      <aside className="account-cover">
        <Brand/>
        <div><div className="account-kicker">NEU CAMPUS STORE</div>
          <h2>Phong cách của bạn,<br/>cộng đồng NEU.</h2>
          <p>Khám phá bộ sưu tập và ưu đãi dành cho sinh viên.</p></div>
        <span className="account-cover-mark" aria-hidden="true">N</span>
      </aside>
      <div className="account-panel">
        <div className="account-tabs" aria-label="Chọn màn hình">
          <button className={!register ? 'selected' : ''} onClick={() => switchMode('login')}>Đăng nhập</button>
          <button className={register ? 'selected' : ''} onClick={() => switchMode('register')}>Đăng ký</button>
        </div>
        <div className="kicker">NEUSHOP ACCOUNT</div>
        <h2>{register ? 'Tạo tài khoản' : 'Chào mừng trở lại'}</h2>
        <p>{register ? 'Giao diện mẫu dành cho thành viên mới.' : 'Giao diện mẫu dành cho thành viên NEUSHOP.'}</p>
        <div className="account-fields">
          {register && <label>Họ và tên<input readOnly placeholder="Nguyễn Minh Anh"/></label>}
          <label>Email<input readOnly placeholder="ban@neu.edu.vn"/></label>
          <label>Mật khẩu<input readOnly placeholder="••••••••"/></label>
          {register && <label>Nhập lại mật khẩu<input readOnly placeholder="••••••••"/></label>}
          <button className="primary full" onClick={() => setNotice(true)}>{register ? 'Đăng ký' : 'Đăng nhập'} <Icon name="arrow"/></button>
        </div>
        <p className="account-note" role="status">{notice ? 'Đây là bản mẫu giao diện. Chức năng tài khoản chưa được kết nối.' : 'Bản mẫu giao diện · Chưa kết nối tài khoản.'}</p>
      </div>
    </div>
  </section>;
}
