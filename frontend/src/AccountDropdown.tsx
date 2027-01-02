import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

export function AccountDropdown({ preview, onPreview, displayName }: { preview: boolean; onPreview: (value: boolean) => void; displayName: string }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [notice, setNotice] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function outside(e: PointerEvent) { if (!ref.current?.contains(e.target as Node)) setOpen(false); }
    function escape(e: KeyboardEvent) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  function close() { setOpen(false); setNotice(false); }
  return <div className="account-dropdown" ref={ref}>
    <button className="account-trigger" onClick={() => setOpen(!open)} aria-expanded={open}>
      {preview ? displayName : 'Tài khoản'} <Icon name="down" size={15}/>
    </button>
    {open && <div className="account-popover">
      {preview ? <>
        <div className="account-popover-heading"><strong>{displayName}</strong><small>Hồ sơ xem thử</small></div>
        <a href="#/account" onClick={close}>Thông tin tài khoản <Icon name="arrow" size={16}/></a>
        <a href="#/orders" onClick={close}>Đơn hàng <Icon name="arrow" size={16}/></a>
        <a href="#/offers" onClick={close}>Ưu đãi của tôi <Icon name="arrow" size={16}/></a>
        <button className="preview-exit" onClick={() => { onPreview(false); close(); }}>Thoát bản xem thử</button>
      </> : <>
        <div className="account-tabs">
          <button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setNotice(false); }}>Đăng nhập</button>
          <button className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setNotice(false); }}>Đăng ký</button>
        </div>
        <div className="account-fields">
          {mode === 'register' && <label>Họ và tên<input readOnly placeholder="Nguyễn Minh Anh"/></label>}
          <label>Email<input readOnly placeholder="ban@neu.edu.vn"/></label>
          <label>Mật khẩu<input readOnly placeholder="••••••••"/></label>
          {mode === 'register' && <label>Nhập lại mật khẩu<input readOnly placeholder="••••••••"/></label>}
          <button className="primary full" onClick={() => setNotice(true)}>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}</button>
        </div>
        <p className="account-note" role="status">{notice ? 'Chức năng tài khoản thật chưa được kết nối.' : 'Bản mẫu giao diện · Trường chỉ đọc.'}</p>
        <button className="preview-link" onClick={() => { onPreview(true); close(); }}>Xem thử menu sau đăng nhập</button>
      </>}
    </div>}
  </div>;
}
