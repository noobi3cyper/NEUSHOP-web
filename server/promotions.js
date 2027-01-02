const promotions = [
  { code: 'CAMPUS10', title: 'Ưu đãi tân sinh viên', percent: 10, description: 'Giảm 10% giá trị sản phẩm trong đơn.' },
  { code: 'STUDIO15', title: 'Studio 207 Collab', percent: 15, description: 'Giảm 15% cho đơn hàng trong chiến dịch.' }
];

function applyPromotion(rawCode, subtotal) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { code: '', discount: 0 };
  const offer = promotions.find(p => p.code === code);
  if (!offer) throw new Error('Mã ưu đãi không hợp lệ.');
  return { code, discount: Math.floor(subtotal * offer.percent / 100) };
}

module.exports = { promotions, applyPromotion };
