export type Category = 'TRANG_PHUC' | 'PHU_KIEN' | 'DO_LUU_NIEM';
export type Product = {
  id: number; name: string; type: Category; price: number; stock: number; image: string;
  size: string; seller: string; desc: string; condition: string;
};
export type CartItem = { id: number; quantity: number };
export type Promotion = { code: string; title: string; percent: number; description: string };
export type Order = {
  id: number; createdAt: string; total: number; status: string; payment: string;
  subtotal?: number; discount?: number; promoCode?: string;
  statusHistory?: { status: string; at: string }[];
  customer: { name: string; phone: string; point: string; note: string };
  items: { id: number; name: string; price: number; quantity: number }[];
};
export const categories: { value: Category; label: string; short: string }[] = [
  { value: 'TRANG_PHUC', label: 'Trang phục', short: 'Apparel' },
  { value: 'PHU_KIEN', label: 'Phụ kiện', short: 'Accessories' },
  { value: 'DO_LUU_NIEM', label: 'Đồ lưu niệm', short: 'Souvenirs' }
];
export const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
export const categoryName = (type: Category) => categories.find(c => c.value === type)?.label || type;
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch('/api' + path, {
    ...options, headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Không thể hoàn tất yêu cầu.');
  return data as T;
}
export type OrderProgress = Pick<Order, 'id' | 'status' | 'createdAt' | 'statusHistory'>;
