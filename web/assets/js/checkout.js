document.addEventListener('DOMContentLoaded', async () => {
  if (!await window.neuReady) return;
  const cart = JSON.parse(localStorage.getItem('neuShopCart')) || [];
  if (!cart.length) { alert('Giỏ hàng trống.'); location.href = 'index.html'; return; }
  const summary = document.getElementById('checkoutSummaryList');
  const format = value => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  for (const item of cart) {
    const row = document.createElement('p');
    row.textContent = item.name + ' · ' + format(item.price);
    summary.append(row);
  }
  document.getElementById('finalTotal').textContent = format(cart.reduce((sum, item) => sum + item.price, 0));
  const form = document.getElementById('checkoutForm');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (button) button.disabled = true;
    try {
      const value = id => document.getElementById(id).value;
      const order = await window.neuApi.request('/orders', { method: 'POST', body: JSON.stringify({
        customer: { name: value('custName'), phone: value('custPhone'),
          point: value('deliveryPoint'), note: value('orderNote') },
        items: cart.map(item => ({ id: item.id })),
        payment: document.querySelector('input[name="payment"]:checked').value === 'COD' ? 'cod' : 'transfer'
      }) });
      localStorage.removeItem('neuShopCart');
      alert('Đã ghi nhận đơn hàng #' + order.id);
      location.href = 'index.html';
    } catch (error) { alert(error.message); }
    finally { if (button) button.disabled = false; }
  });
});
