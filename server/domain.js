function productInput(body) {
  const { name, type, price, image, size, seller, desc, condition } = body || {};
  const stock = body?.stock ?? 0;
  if (!Number.isSafeInteger(stock) || stock < 0 || stock > 1000000) throw new Error('Tồn kho không hợp lệ.');
  if (typeof name !== 'string' || !name.trim() ||
      !['TRANG_PHUC', 'PHU_KIEN', 'DO_LUU_NIEM'].includes(type) ||
      !Number.isSafeInteger(price) || price < 0) {
    throw new Error('Tên, danh mục hoặc giá sản phẩm không hợp lệ.');
  }
  return { name: name.trim(), type, price, stock, image: String(image || ''),
    size: String(size || 'Free Size'), seller: String(seller || 'NEU Store'),
    desc: String(desc || ''), condition: String(condition || 'Mới 100%') };
}

function orderLines(items, products) {
  if (!Array.isArray(items) || !items.length) throw new Error('Giỏ hàng trống.');
  const quantities = new Map();
  for (const item of items) {
    const id = Number(item.id);
    const qty = Number(item.quantity ?? 1);
    if (!Number.isSafeInteger(id) || !Number.isSafeInteger(qty) || qty < 1 || qty > 100)
      throw new Error('Số lượng không hợp lệ.');
    quantities.set(id, (quantities.get(id) || 0) + qty);
  }
  return [...quantities].map(([id, quantity]) => {
    const product = products.find(p => p.id === id);
    if (!product || quantity > 100) throw new Error('Sản phẩm hoặc số lượng không hợp lệ.');
    return { id, name: product.name, price: product.price, quantity };
  });
}
const ORDER_PENDING = 'Chờ xác nhận';
const ORDER_CONFIRMED = 'Đã xác nhận';
const ORDER_REJECTED = 'Đã từ chối';

function canReviewOrder(current, next) {
  return current === ORDER_PENDING && [ORDER_CONFIRMED, ORDER_REJECTED].includes(next);
}
function stockDelta(value) {
  if (!Number.isSafeInteger(value) || value === 0 || Math.abs(value) > 1000000) throw new Error('Mức điều chỉnh không hợp lệ.');
  return value;
}
module.exports = { productInput, orderLines, stockDelta, canReviewOrder, ORDER_PENDING, ORDER_CONFIRMED, ORDER_REJECTED };
