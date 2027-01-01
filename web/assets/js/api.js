window.neuApi = {
  async request(path, options = {}) {
    const response = await fetch('/api' + path, {
      ...options, headers: { 'Content-Type': 'application/json', ...options.headers }
    });
    if (response.status === 204) return null;
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Không thể hoàn tất yêu cầu.');
    return data;
  },
  saveProduct(data, id) {
    return this.request('/products' + (id ? '/' + id : ''), {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(data)
    });
  },
  deleteProduct(id) { return this.request('/products/' + id, { method: 'DELETE' }); }
};
window.neuReady = window.neuApi.request('/products').then(products => {
  localStorage.setItem('neuProducts', JSON.stringify(products));
  return true;
}).catch(error => {
  const notice = document.createElement('div');
  notice.setAttribute('role', 'alert');
  notice.style.cssText = 'background:#fee2e2;color:#991b1b;padding:12px;text-align:center;position:relative;z-index:9999';
  notice.textContent = 'Không kết nối được máy chủ. Vui lòng tải lại trang. ' + error.message;
  document.body.prepend(notice);
  return false;
});
