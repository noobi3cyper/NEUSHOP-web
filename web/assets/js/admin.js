/**
 * NEUSHOP - Master Admin Controller (CRUD & UI Logic)
 */

document.addEventListener('DOMContentLoaded', async () => {
    if (!await window.neuReady) return;
    // ==========================================
    // 1. KIỂM TRA PHÂN QUYỀN ADMIN
    // ==========================================
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || currentUser.email !== 'admin@st.neu.edu.vn') {
        alert('Truy cập bị từ chối! Bạn không có quyền quản trị viên.');
        window.location.href = 'index.html';
        return;
    }

    // ==========================================
    // 2. KHỞI TẠO BIẾN TOÀN CỤC & DOM
    // ==========================================
    let products = JSON.parse(localStorage.getItem('neuProducts')) || [];
    let editingId = null; // Trạng thái: null (Đang thêm mới) hoặc ID (Đang sửa)

    const adminAddForm = document.getElementById('adminAddForm');
    const productListContainer = document.getElementById('adminProductList');
    const submitBtn = document.getElementById('submitBtn');

    // UI Elements cho Format Giá
    const priceInput = document.getElementById('itemPrice');
    const pricePreview = document.getElementById('pricePreview');

    // ==========================================
    // 3. LOGIC GIAO DIỆN (UX)
    // ==========================================

    if (priceInput && pricePreview) {
        priceInput.addEventListener('input', function(e) {
            const value = e.target.value;
            if (value) {
                const formatted = new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND'
                }).format(value);
                pricePreview.innerText = `Số tiền: ${formatted}`;
            } else {
                pricePreview.innerText = `Số tiền: 0 ₫`;
            }
        });
    }

    document.getElementById('adminLogout')?.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });

    // ==========================================
    // 4. LOGIC QUẢN LÝ SẢN PHẨM (CRUD ENGINE)
    // ==========================================

    const getSelectedSizes = () => {
        const checked = document.querySelectorAll('input[name="sizes"]:checked');
        return Array.from(checked).map(cb => cb.value).join(', ') || "Free Size";
    };

    // 4.1. RENDER
    const renderAdminList = () => {
        if (!productListContainer) return;

        productListContainer.innerHTML = products.map(p => `
            <tr>
                <td style="padding: 12px; display: flex; align-items: center; gap: 10px;">
                    <img src="${p.image}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;" onerror="this.src='assets/img/neu.jpg'">
                    <div>
                        <div style="font-weight: 600; font-size: 0.9rem;">${p.name}</div>
                        <small style="color: #666;">Size: ${p.size || 'N/A'}</small>
                    </div>
                </td>
                <td style="padding: 12px; font-size: 0.85rem;">
                    <span class="badge ${p.type === 'TRANG_PHUC' ? 'badge-official' : (p.type === 'PHU_KIEN' ? 'badge-service' : 'badge-club')}">${p.type.replace('_', ' ')}</span>
                </td>
                <td style="padding: 12px; font-weight: 600; color: var(--primary-color); font-size: 0.85rem;">
                    ${new Intl.NumberFormat('vi-VN').format(p.price)}đ
                </td>
                <td style="padding: 12px; text-align: center;">
                    <button type="button" class="btn-icon btn-edit" onclick="handleEdit(${p.id})" title="Chỉnh sửa"><i class="fa-solid fa-pen"></i></button>
                    <button type="button" class="btn-icon btn-delete" onclick="handleDelete(${p.id})" title="Xóa"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    };

    // 4.2. DELETE
    window.handleDelete = async (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
        try {
            await window.neuApi.deleteProduct(id);
            products = products.filter(p => p.id !== id);
            localStorage.setItem('neuProducts', JSON.stringify(products));
            renderAdminList();
        } catch (error) { alert(error.message); }
    };

    // 4.3. PREPARE UPDATE (Đã sửa lỗi DOM)
    window.handleEdit = (id) => {
        const item = products.find(p => p.id === id);
        if (!item) return;

        editingId = id;

        // Đổ dữ liệu text/number
        document.getElementById('itemType').value = item.type;
        document.getElementById('itemName').value = item.name;
        document.getElementById('itemPrice').value = item.price;
        document.getElementById('itemImage').value = item.image;
        document.getElementById('itemDesc').value = item.desc;

        if(priceInput) priceInput.dispatchEvent(new Event('input'));

        // Đổ dữ liệu Checkbox Sizes
        const sizes = item.size ? item.size.split(', ') : [];
        document.querySelectorAll('input[name="sizes"]').forEach(cb => {
            cb.checked = sizes.includes(cb.value);
        });

        // Thay đổi giao diện Form: Tìm TẤT CẢ các thẻ card bên trong form để bôi viền xanh
        if(submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Lưu Cập Nhật';
        adminAddForm.querySelectorAll('.admin-card').forEach(card => card.classList.add('editing-mode'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 4.4. SUBMIT: Xử lý Thêm/Sửa (Đã sửa lỗi DOM)
    adminAddForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = {
            type: document.getElementById('itemType').value,
            name: document.getElementById('itemName').value.trim(),
            price: Number(document.getElementById('itemPrice').value),
            size: getSelectedSizes(),
            image: document.getElementById('itemImage').value.trim(),
            seller: document.getElementById('itemSeller')?.value.trim() || 'NEU Store',
            desc: document.getElementById('itemDesc').value.trim(),
            condition: 'Mới 100%'
        };
        try {
            const saved = await window.neuApi.saveProduct(formData, editingId);
            if (editingId) products = products.map(p => p.id === editingId ? saved : p);
            else products.unshift(saved);
            localStorage.setItem('neuProducts', JSON.stringify(products));
            editingId = null;
            if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Đăng Sản Phẩm';
            adminAddForm.querySelectorAll('.admin-card').forEach(card => card.classList.remove('editing-mode'));
            adminAddForm.reset();
            if (pricePreview) pricePreview.innerText = 'Số tiền: 0 ₫';
            renderAdminList();
            alert('Đã lưu sản phẩm.');
        } catch (error) { alert(error.message); }
    });

    // Khởi tạo
    renderAdminList();
    try {
        const orders = await window.neuApi.request('/orders');
        const section = document.createElement('section');
        section.className = 'container';
        const heading = document.createElement('h2');
        heading.textContent = 'Đơn hàng';
        section.append(heading);
        if (!orders.length) section.append(document.createTextNode('Chưa có đơn hàng.'));
        for (const order of orders) {
            const row = document.createElement('p');
            row.textContent = '#' + order.id + ' · ' + order.customer.name + ' · ' +
              new Intl.NumberFormat('vi-VN').format(order.total) + ' ₫ · ' + order.status;
            section.append(row);
        }
        document.body.append(section);
    } catch (error) { alert(error.message); }
});