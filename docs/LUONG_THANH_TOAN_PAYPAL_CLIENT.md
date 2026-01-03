## 📋 Tổng Quan

Hệ thống hỗ trợ khách hàng thanh toán PayPal từ 2 vị trí:

1. **Trang Sản Phẩm**: Khách hàng có thể thanh toán trực tiếp từ trang sản phẩm
2. **Giỏ Hàng**: Khách hàng có thể thanh toán từ giỏ hàng (cart drawer) hoặc trang cart

---

## 🛍️ Scenario 1: Thanh Toán Từ Trang Sản Phẩm

### Khi Nào Sử Dụng
- Khách hàng đang xem một sản phẩm cụ thể
- Muốn mua ngay sản phẩm đó mà không cần thêm vào giỏ hàng trước

### Quy Trình Hoạt Động

```
1. Khách hàng chọn sản phẩm (màu sắc, kích thước, số lượng)
   ↓
2. Click nút PayPal trên trang sản phẩm
   ↓
3. Hệ thống tạo đơn hàng PayPal và Shopify
   ↓
4. Popup PayPal hiển thị để khách hàng đăng nhập và nhập địa chỉ giao hàng
   ↓
5. Hệ thống tự động tính phí vận chuyển dựa trên địa chỉ
   ↓
6. Khách hàng xác nhận thanh toán trong PayPal
   ↓
7. Hệ thống xử lý thanh toán và tạo đơn hàng Shopify
   ↓
8. Khách hàng được chuyển đến trang cảm ơn
```

### Đặc Điểm
- ✅ Khách hàng nhập địa chỉ giao hàng trực tiếp trong popup PayPal
- ✅ Phí vận chuyển được tính tự động
- ✅ Giỏ hàng cũ được giữ lại (không bị xóa)

---

## 🛒 Scenario 2: Thanh Toán Từ Giỏ Hàng

### Khi Nào Sử Dụng
- Khách hàng đã thêm nhiều sản phẩm vào giỏ hàng
- Muốn thanh toán tất cả sản phẩm trong giỏ hàng

### Quy Trình Hoạt Động

```
1. Khách hàng có nhiều sản phẩm trong giỏ hàng
   ↓
2. Mở giỏ hàng và click nút "Buy with Paypal"
   ↓
3. Chuyển đến trang checkout
   ↓
4. Khách hàng điền thông tin địa chỉ giao hàng trên trang checkout
   ↓
5. Chọn phương thức vận chuyển
   ↓
6. Click nút PayPal để thanh toán
   ↓
7. Popup PayPal hiển thị để khách hàng xác nhận
   ↓
8. Hệ thống xử lý thanh toán và tạo đơn hàng Shopify
   ↓
9. Khách hàng được chuyển đến trang cảm ơn
```

### Đặc Điểm
- ✅ Khách hàng điền địa chỉ trên trang checkout (không phải trong PayPal)
- ✅ Có thể chọn phương thức vận chuyển trước khi thanh toán
- ✅ Tạo tài khoản khách hàng tự động (nếu chưa có)
- ✅ Giỏ hàng được xóa sau khi thanh toán thành công

---

## 🔄 So Sánh Hai Luồng

| Tiêu Chí | Trang Sản Phẩm | Giỏ Hàng |
|----------|---------------|----------|
| **Vị trí bắt đầu** | Trang sản phẩm | Giỏ hàng → Trang checkout |
| **Số lượng sản phẩm** | 1 sản phẩm | Nhiều sản phẩm |
| **Nhập địa chỉ** | Trong popup PayPal | Trên trang checkout |
| **Chọn vận chuyển** | Tự động (chọn option đầu tiên) | Chọn thủ công |
| **Tạo tài khoản** | ❌ Không | ✅ Có |
| **Giỏ hàng sau thanh toán** | Giữ nguyên | Xóa hết |

---

## ✅ Kết Quả Cuối Cùng

Sau khi thanh toán thành công, cả hai luồng đều:

1. ✅ Tạo đơn hàng trong Shopify
2. ✅ Xử lý thanh toán PayPal
3. ✅ Lưu thông tin đơn hàng vào hệ thống
4. ✅ Chuyển khách hàng đến trang cảm ơn với:
   - Mã đơn hàng Shopify
   - Mã đơn hàng PayPal

---

## 📱 Trang Cảm Ơn

Khách hàng sẽ được chuyển đến trang:
```
/pages/thank-your-order?orderId={mã_đơn_shopify}&orderPaypalId={mã_đơn_paypal}
```

Trang này hiển thị:
- Thông tin đơn hàng
- Chi tiết sản phẩm đã mua
- Trạng thái thanh toán
- Thông tin vận chuyển

---

## ⚠️ Lưu Ý Quan Trọng

1. **Thanh toán từ trang sản phẩm**: Phù hợp khi khách hàng muốn mua nhanh 1 sản phẩm
2. **Thanh toán từ giỏ hàng**: Phù hợp khi khách hàng muốn mua nhiều sản phẩm cùng lúc
3. **Thông tin địa chỉ**: Phải đầy đủ để hệ thống tính phí vận chuyển chính xác
4. **Giỏ hàng**: Khi thanh toán từ trang sản phẩm, giỏ hàng cũ được giữ lại để khách hàng có thể mua thêm sau
