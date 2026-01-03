# Tài Liệu Luồng Thanh Toán PayPal

Tài liệu này mô tả chi tiết các scenario về luồng hoạt động khi khách hàng thanh toán bằng PayPal từ **Product Form** và **Cart Drawer**.

---

## 📋 Mục Lục

1. [Tổng Quan](#tổng-quan)
2. [Scenario 1: Thanh Toán Từ Product Form](#scenario-1-thanh-toán-từ-product-form)
3. [Scenario 2: Thanh Toán Từ Cart Drawer](#scenario-2-thanh-toán-từ-cart-drawer)
4. [Chi Tiết Các Bước Xử Lý](#chi-tiết-các-bước-xử-lý)
5. [So Sánh Hai Luồng](#so-sánh-hai-luồng)

---

## 🎯 Tổng Quan

Hệ thống hỗ trợ 2 điểm bắt đầu thanh toán PayPal:

- **Product Form**: Nút PayPal được hiển thị trực tiếp trên trang sản phẩm
- **Cart Drawer**: Nút PayPal trong giỏ hàng, sau đó redirect đến trang checkout

Cả hai luồng đều sử dụng PayPal SDK để xử lý thanh toán và tích hợp với Shopify để tạo đơn hàng.

---

## 🛍️ Scenario 1: Thanh Toán Từ Product Form

### Vị Trí: Trang Sản Phẩm (`/products/{handle}`)

### Luồng Hoạt Động:

```
1. User chọn sản phẩm (variant, quantity)
   ↓
2. Click nút PayPal trên product form
   ↓
3. PayPal SDK trigger createOrder()
   ↓
4. Xử lý cart và tạo PayPal order
   ↓
5. PayPal popup hiển thị
   ↓
6. User nhập địa chỉ shipping trong PayPal
   ↓
7. onShippingAddressChange() được trigger
   ↓
8. Cập nhật PayPal order và Shopify draft order
   ↓
9. User approve thanh toán
   ↓
10. onApprove() capture payment
    ↓
11. Tạo customer và complete Shopify order
    ↓
12. Restore cart gốc
    ↓
13. Redirect đến trang thank you
```

### Chi Tiết Từng Bước:

#### **Bước 1-2: Khởi Tạo**
- User đang ở trang sản phẩm
- Click nút PayPal (ID: `paypal-button-container_product-form`)
- Button được render bởi `button-paypal.ui.js`

#### **Bước 3-4: Create PayPal Order (`createOrder` callback)**

**File**: `scripts/handlers/product-form.handler.js`

1. **Lấy dữ liệu cart:**
   - Gọi `getItemCartDataShopify(POSITION_PAYPAL_BTN.PRODUCT_FORM)`
   - **Logic đặc biệt**: Clear cart hiện tại → Add sản phẩm đang chọn → Lấy cart mới
   - Lưu `originalCart` (cart gốc trước khi clear) để restore sau

2. **Tạo PayPal Order:**
   - Gọi `gatewayController.createOrderPaypal(currentCart)`
   - Payload được convert qua `convertCartPayload()`
   - Gửi request đến gateway server: `POST /api/stores/public/payments/shopify-create-order`
   - Nhận về `PayPal Order ID`

3. **Tạo Shopify Draft Order:**
   - Convert cart data thành Shopify draft order format
   - Gọi `appShopifyService.createDraftOrder()`
   - Lưu `currentDraftOrder` vào `sharedData`

4. **Lưu trữ dữ liệu:**
   ```javascript
   sharedData = {
     currentCart: currentCart,        // Cart chỉ chứa sản phẩm đang chọn
     dataOrderPaypal: dataOrderPaypal, // PayPal order response
     originalCart: originalCart,      // Cart gốc (có thể rỗng hoặc có items khác)
     currentDraftOrder: currentDraftOrder
   }
   ```

5. **Return PayPal Order ID** cho PayPal SDK

#### **Bước 5-6: PayPal Popup**
- PayPal SDK mở popup cho user đăng nhập và nhập địa chỉ giao hàng

#### **Bước 7-8: Cập Nhật Shipping (`onShippingAddressChange` callback)**

**File**: `scripts/handlers/product-form.handler.js`

1. **Lấy địa chỉ từ PayPal:**
   - Nhận `shippingAddress` từ PayPal popup
   - Convert sang format Shopify shipping payload

2. **Lấy Shipping Rates:**
   - Gọi `cartService.getAllShippingRates(shippingPayload)`
   - Shopify trả về danh sách shipping options
   - Chọn rate đầu tiên (mặc định)

3. **Cập nhật Shopify Draft Order:**
   - Convert shipping info thành draft order update format
   - Gọi `appShopifyService.updateDraftOrder()` với shipping info

4. **Cập nhật PayPal Order:**
   - Gọi `gatewayController.updateOrderPaypal()` với shipping price
   - Payload bao gồm:
     - `orderID`: PayPal order ID
     - `shipping_price`: Giá shipping đã chọn
     - `tax_price`: Thuế (từ draft order)
     - `total_discount`: Discount (từ draft order)

5. **Lưu dữ liệu đã cập nhật:**
   ```javascript
   sharedData = {
     ...sharedData,
     shipping_rate: selectedRate,
     dataOrderPaypal: updatedPayPalOrder,
     updatedOrderPaypalPayload: newItemData
   }
   ```

6. **Return PayPal Order ID** (updated)

#### **Bước 9-11: Approve & Capture (`onApprove` callback)**

**File**: `scripts/handlers/product-form.handler.js`

1. **Capture PayPal Payment:**
   - Gọi `gatewayController.captureOrderPaypal({ orderID })`
   - Gateway server capture payment từ PayPal
   - Nhận về thông tin payer

2. **Hoàn thành Shopify Order:**
   - Gọi `appShopifyService.completeDraftOrder(draftOrderId)`
   - Shopify convert draft order thành order thực tế
   - Lưu order vào `sharedData.currentDraftOrder.order`

3. **Lưu thông tin vào localStorage:**
   ```javascript
   localStorage.setItem('orderPaypalId', data.orderID);
   localStorage.setItem('orderShopify', JSON.stringify(order));
   ```

#### **Bước 12: Restore Cart Gốc**

**File**: `scripts/handlers/product-form.handler.js`

- Gọi `cartService.restoreOriginalCart(sharedData.originalCart)`
- **Logic:**
  - Clear cart hiện tại
  - Nếu `originalCart` có items → Add lại tất cả items
  - Nếu `originalCart` rỗng → Chỉ clear cart

#### **Bước 13: Redirect**

**File**: `scripts/handlers/product-form.handler.js`

```javascript
const url = new URL("https://lattex-store.myshopify.com/pages/thank-your-order");

// Extract numeric Shopify order ID from GID for public endpoint
let orderIdNumeric = '';
if (sharedData.currentDraftOrder.order && sharedData.currentDraftOrder.order.id) {
    const match = sharedData.currentDraftOrder.order.id.match(/\/Order\/(\d+)/);
    if (match) {
        orderIdNumeric = match[1];
    }
}

if (orderIdNumeric) {
    url.searchParams.set("orderId", orderIdNumeric);
}
url.searchParams.set("orderPaypalId", data.orderID.toString());
window.location.href = url.toString();
```

**Lưu ý**: URL bao gồm cả `orderId` (numeric ID) và `orderPaypalId` để có thể fetch order từ App Proxy endpoint.

---

## 🛒 Scenario 2: Thanh Toán Từ Cart Drawer

### Vị Trí: Cart Drawer → Trang Checkout (`/pages/checkout`)

### Luồng Hoạt Động:

```
1. User có items trong cart
   ↓
2. Mở cart drawer và click nút "Buy with Paypal"
   ↓
3. Redirect đến trang /pages/checkout
   ↓
4. Trang checkout render và load cart data
   ↓
5. User điền form địa chỉ giao hàng
   ↓
6. Click nút PayPal trên checkout page
   ↓
7. onClick() validate form địa chỉ
   ↓
8. PayPal SDK trigger createOrder()
   ↓
9. Tạo PayPal order từ cart hiện tại
   ↓
10. PayPal popup hiển thị (không có shipping address change)
    ↓
11. User approve thanh toán
    ↓
12. onApprove() capture payment
    ↓
13. Tạo customer và complete Shopify order
    ↓
14. Clear cart
    ↓
15. Redirect đến trang thank you
```

### Chi Tiết Từng Bước:

#### **Bước 1-3: Khởi Động từ Cart Drawer**

**File**: `scripts/renderUI/button-paypal.ui.js`

1. **Render button trong cart drawer:**
   - Tìm element `cart-drawer`
   - Tìm `.drawer__footer`
   - Tạo button với ID: `paypal-button-container_cart-drawer`
   - Thêm event listener click → Redirect đến `/pages/checkout`

```javascript
paymentEle.addEventListener('click', () => {
    window.location.href = `${window.location.origin}/pages/checkout`;
});
```

#### **Bước 4: Khởi Tạo Trang Checkout**

**File**: `scripts/renderUI/checkout-page.ui.js`

**Function**: `renderCheckoutPage()`

1. **Load cart data:**
   - Gọi `cartService.getCart()` để lấy cart hiện tại
   - Lưu vào `window.currentCart`

2. **Tạo Draft Order ban đầu:**
   - Convert cart data thành Shopify draft order format
   - Gọi `appShopifyService.createDraftOrder()`
   - Lưu vào `window.currentDraftOrder`
   - **Mục đích**: Tính toán tax và shipping ban đầu

3. **Render UI:**
   - Render cart items vào order summary
   - Render shipping options (nếu có)
   - Setup event handlers cho form

4. **Render PayPal button:**
   - Tìm element `#paypal-button-container__checkout`
   - Render PayPal button với callbacks từ `createPaypalCallbackCheckoutForms()`

#### **Bước 5-7: Validate Form**

**File**: `scripts/handlers/checkout-page/button-paypal.handler.js`

**Callback**: `onClick(data, actions)`

1. **Kiểm tra form tồn tại:**
   - Tìm `#deliveryForm`
   - Nếu không có → Alert và reject

2. **Validate các trường địa chỉ:**
   - `countryCode` (select)
   - `address1` (input)
   - `city` (input)
   - `provinceCode` (input)
   - `zip` (input)

3. **Nếu thiếu trường:**
   - Alert: "⚠️ Vui lòng điền đầy đủ thông tin địa chỉ"
   - Return `actions.reject()` → Không mở PayPal popup

4. **Nếu đầy đủ:**
   - Return `actions.resolve()` → Mở PayPal popup

#### **Bước 8-9: Create PayPal Order**

**File**: `scripts/handlers/checkout-page/button-paypal.handler.js`

**Callback**: `createOrder(data, actions)`

1. **Tạo PayPal Order:**
   - Gọi `gatewayController.createOrderPaypal(window.currentCart)`
   - `currentCart` đã được load từ bước 4
   - Payload được convert và gửi đến gateway server
   - Nhận về `PayPal Order ID`

2. **Return PayPal Order ID** cho PayPal SDK

**Lưu ý**: Không có bước tạo draft order ở đây vì đã tạo ở bước 4.

#### **Bước 10: PayPal Popup**

- PayPal SDK mở popup
- User đăng nhập PayPal và approve payment
- **Không có `onShippingAddressChange` callback** vì địa chỉ đã được nhập trong checkout form

#### **Bước 11-13: Approve & Capture**

**File**: `scripts/handlers/checkout-page/button-paypal.handler.js`

**Callback**: `onApprove(data, actions)`

1. **Capture PayPal Payment:**
   - Gọi `gatewayController.captureOrderPaypal({ orderID: data.orderID })`
   - Gateway server capture payment
   - Nhận về thông tin `payer`

2. **Tạo Customer trong Shopify:**
   - Convert PayPal payer info thành Shopify customer format
   - Gọi `appShopifyService.createCustomer({ customerData })`
   - Nếu thành công → Cập nhật draft order với `customerId`

3. **Hoàn thành Shopify Order:**
   - Gọi `appShopifyService.completeDraftOrder(window.currentDraftOrder.id)`
   - Shopify convert draft order thành order
   - Lưu order vào `window.currentOrderShopify`

4. **Lưu thông tin vào localStorage:**
   ```javascript
   localStorage.setItem('orderPaypalId', data.orderID.toString());
   localStorage.setItem('orderShopify', JSON.stringify(window.currentOrderShopify));
   ```

#### **Bước 14: Clear Cart**

**File**: `scripts/handlers/checkout-page/button-paypal.handler.js`

- Gọi `cartService.clearCart()`
- Xóa toàn bộ items trong cart

#### **Bước 15: Redirect**

**File**: `scripts/handlers/checkout-page/button-paypal.handler.js`

```javascript
const url = new URL("https://lattex-store.myshopify.com/pages/thank-your-order");

// Extract numeric order ID từ GID
let orderIdNumeric = '';
if (window.currentOrderShopify?.id) {
    const match = window.currentOrderShopify.id.match(/\/Order\/(\d+)/);
    if (match) orderIdNumeric = match[1];
}

if (orderIdNumeric) {
    url.searchParams.set("orderId", orderIdNumeric);
}
url.searchParams.set("orderPaypalId", data.orderID.toString());
window.location.href = url.toString();
```

**Lưu ý**: Trong scenario này, URL có thêm `orderId` (numeric ID) để có thể fetch order từ App Proxy endpoint.

---

## 🔍 Chi Tiết Các Bước Xử Lý

### 1. Cart Data Handling

#### **Product Form:**
- **Current Cart**: Cart chỉ chứa sản phẩm đang chọn (được tạo mới)
- **Original Cart**: Cart gốc trước khi clear (để restore sau)
- **Logic**: Clear → Add product → Use new cart → Restore original

#### **Cart Drawer:**
- **Current Cart**: Cart hiện tại (đã có sẵn items)
- **Logic**: Sử dụng cart hiện tại trực tiếp

### 2. Draft Order Creation

#### **Product Form:**
- Tạo draft order ngay sau khi có PayPal order ID
- Update draft order khi có shipping address từ PayPal

#### **Cart Drawer:**
- Tạo draft order ngay khi load trang checkout (trước khi click PayPal)
- Dùng để tính toán tax và shipping ban đầu
- Update draft order khi user thay đổi shipping method trong form

### 3. Shipping Address Handling

#### **Product Form:**
- User nhập địa chỉ **trong PayPal popup**
- `onShippingAddressChange` callback được trigger
- Cập nhật cả PayPal order và Shopify draft order

#### **Cart Drawer:**
- User nhập địa chỉ **trong checkout form**
- `onClick` validate form trước khi mở PayPal popup
- **Không có** `onShippingAddressChange` callback

### 4. Customer Creation

#### **Product Form:**
- **Không tạo customer** trong Shopify
- Draft order được complete mà không có customer

#### **Cart Drawer:**
- **Tạo customer** từ PayPal payer info
- Update draft order với `customerId` trước khi complete

### 5. Cart Cleanup

#### **Product Form:**
- **Restore original cart** sau khi thanh toán thành công
- Nếu original cart rỗng → Clear cart
- Nếu original cart có items → Add lại items

#### **Cart Drawer:**
- **Clear cart** hoàn toàn sau khi thanh toán thành công

### 6. Redirect URL

#### **Product Form:**
```javascript
/pages/thank-your-order?orderId={numericId}&orderPaypalId={paypalOrderId}
```

**Logic:**
- Extract numeric order ID từ `sharedData.currentDraftOrder.order.id` (GID format)
- Thêm cả `orderId` và `orderPaypalId` vào URL params

#### **Cart Drawer:**
```javascript
/pages/thank-your-order?orderId={numericId}&orderPaypalId={paypalOrderId}
```

**Logic:**
- Extract numeric order ID từ `window.currentOrderShopify.id` (GID format)
- Thêm cả `orderId` và `orderPaypalId` vào URL params

**Lưu ý**: Cả hai luồng đều có cùng format URL với cả `orderId` và `orderPaypalId` để có thể fetch order từ App Proxy endpoint.

---

## 📊 So Sánh Hai Luồng

| Tiêu Chí | Product Form | Cart Drawer |
|----------|--------------|-------------|
| **Vị trí bắt đầu** | Trang sản phẩm | Cart drawer → Checkout page |
| **Cart handling** | Clear → Add → Restore | Sử dụng cart hiện tại |
| **Draft order** | Tạo sau khi có PayPal order | Tạo khi load checkout page |
| **Shipping address** | Nhập trong PayPal popup | Nhập trong checkout form |
| **onShippingAddressChange** | ✅ Có | ❌ Không |
| **Customer creation** | ❌ Không | ✅ Có |
| **Cart sau thanh toán** | Restore original | Clear hoàn toàn |
| **URL redirect** | Có cả `orderId` và `orderPaypalId` | Có cả `orderId` và `orderPaypalId` |

---

## 🗂️ Files Liên Quan

### Core Files:
- `scripts/renderUI/button-paypal.ui.js` - Render PayPal buttons
- `scripts/renderUI/checkout-page.ui.js` - Render checkout page
- `scripts/handlers/product-form.handler.js` - Product form callbacks
- `scripts/handlers/checkout-page/button-paypal.handler.js` - Checkout page callbacks

### Service Files:
- `scripts/api/services/server-gateway/paypal.service.js` - PayPal gateway service
- `scripts/api/services/app-shopify/index.js` - Shopify API service
- `scripts/api/services/ajax.service.js` - Cart service
- `scripts/api/repositories/gateway.repository.js` - Gateway repository

### Utility Files:
- `scripts/utils/cart.helper.js` - Cart helper functions
- `scripts/utils/constant.js` - Constants (PAGE_TYPE, POSITION_PAYPAL_BTN)

---

## ⚠️ Lưu Ý Quan Trọng

1. **Product Form**: Luôn restore original cart sau khi thanh toán để không làm mất items của user
2. **Cart Drawer**: Validate form đầy đủ trước khi mở PayPal popup
3. **Draft Order**: Cả hai luồng đều tạo draft order, nhưng thời điểm khác nhau
4. **Shipping**: Product form lấy shipping từ PayPal, Cart drawer lấy từ checkout form
5. **Error Handling**: Cả hai luồng đều có `onError` và `onCancel` callbacks
6. **localStorage**: Cả hai luồng đều lưu `orderPaypalId` và `orderShopify` vào localStorage

---

## 🔄 Flow Diagram (Tổng Quan)

### Product Form Flow:
```
[Product Page] 
  → [Click PayPal] 
  → [Clear Cart + Add Product] 
  → [Create PayPal Order] 
  → [Create Draft Order] 
  → [PayPal Popup] 
  → [User Enter Address] 
  → [Update Orders] 
  → [Approve] 
  → [Capture] 
  → [Complete Order] 
  → [Restore Cart] 
  → [Thank You Page]
```

### Cart Drawer Flow:
```
[Cart Drawer] 
  → [Click PayPal] 
  → [Redirect to Checkout] 
  → [Load Cart + Create Draft Order] 
  → [User Fill Form] 
  → [Click PayPal + Validate] 
  → [Create PayPal Order] 
  → [PayPal Popup] 
  → [Approve] 
  → [Capture] 
  → [Create Customer] 
  → [Complete Order] 
  → [Clear Cart] 
  → [Thank You Page]
```

---

*Tài liệu được cập nhật lần cuối: $(date)*

