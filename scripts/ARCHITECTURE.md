# Frontend Architecture - Middleware + Repository Pattern

## 📁 Cấu trúc thư mục

```
scripts/
├── api/
│   ├── http-client.js              # HTTP Client với Middleware Pattern
│   ├── repositories/               # Repository Layer - Data Access
│   │   ├── shopify.repository.js   # Shopify API calls
│   │   └── gateway.repository.js   # Gateway API calls (PayPal)
│   └── services/                   # Service Layer - Business Logic
│       ├── app-shopify/            # Shopify services
│       │   ├── draftOrders.service.js
│       │   ├── orders.service.js
│       │   └── discounts.service.js
│       ├── server-gateway/         # Gateway services
│       │   └── paypal.service.js
│       └── ajax.service.js         # Cart operations
├── handlers/                       # Event handlers
├── renderUI/                       # UI rendering
├── utils/                          # Utilities & parsers
└── index.js                        # Entry point
```

## 🎯 Design Patterns đã áp dụng

### 1. Middleware Pattern

**File:** `scripts/api/http-client.js`

#### Cách hoạt động:
```javascript
HTTP Request → Request Middlewares → API Call → Response Middlewares → Return Data
                    ↓                                      ↓
            [Logging, Auth, ...]              [Transform, Error Handling]
```

#### Các Middleware có sẵn:

1. **loggingMiddleware**: Log request/response
   ```javascript
   📤 [POST] /api/orders
   📥 [POST] /api/orders { success: true }
   ```

2. **errorHandlingMiddleware**: Xử lý lỗi tập trung
   ```javascript
   ❌ API Error: { status: 400, url: '/api/orders' }
   ```

3. **responseTransformMiddleware**: Tự động extract `response.data`
   ```javascript
   // Thay vì: response.data.success
   // Giờ chỉ cần: response.success
   ```

#### Lợi ích:
- ✅ Không cần log thủ công ở mỗi API call
- ✅ Error handling tập trung, nhất quán
- ✅ Dễ thêm middleware mới (auth, retry, cache, ...)

### 2. Repository Pattern

**Files:**
- `scripts/api/repositories/shopify.repository.js`
- `scripts/api/repositories/gateway.repository.js`

#### Cách hoạt động:
```
Service Layer (Business Logic)
        ↓
Repository Layer (Data Access)
        ↓
HTTP Client (Middleware)
        ↓
External APIs
```

#### Trách nhiệm:

**Repository Layer:**
- ✅ Chỉ làm việc với API calls
- ✅ Build URLs, format payloads
- ✅ Không có business logic

**Service Layer:**
- ✅ Business logic
- ✅ Data transformation
- ✅ Orchestration

## 📝 So sánh Before/After

### Before (Code cũ):

```javascript
// draftOrders.service.js
export async function createDraftOrder({ draftOrderInput }) {
    try {
        const shop = window.Shopify?.shop || '';
        const proxyUrl = `/apps/app-proxy/orders/create-draft-order?shop=${shop}`;
        
        const response = await axios.post(proxyUrl, {
            orderData: draftOrderInput,
        }, {
            headers: {
                'Content-Type': 'application/json',
            },
        });

        console.log('📥 Response:', response);
        if (response.data.success) {
            console.log('✅ Order created in Shopify:', response.data);
            return response.data;
        } else {
            console.error('❌ Failed to create order:', response.error);
            throw new Error(response.error);
        }
    } catch (error) {
        console.error('❌ Error in createOrderShopify:', error);
        throw error;
    }
}
```

**Vấn đề:**
- ❌ Mix business logic + API calls
- ❌ Log thủ công mỗi chỗ
- ❌ Lặp code error handling
- ❌ Hard-coded URL building logic

### After (Code mới):

```javascript
// shopify.repository.js (Data Access)
class ShopifyRepository {
    async createDraftOrder(orderData) {
        const url = this.buildUrl('/orders/create-draft-order');
        return await this.client.post(url, { orderData });
    }
}

// draftOrders.service.js (Business Logic)
export async function createDraftOrder({ draftOrderInput }) {
    try {
        const response = await shopifyRepository.createDraftOrder(draftOrderInput);

        if (response.success) {
            console.log('✅ Order created in Shopify:', response);
            return response;
        } else {
            console.error('❌ Failed to create order:', response.error);
            throw new Error(response.error);
        }
    } catch (error) {
        console.error('❌ Error in createOrderShopify:', error);
        throw error;
    }
}
```

**Lợi ích:**
- ✅ Tách biệt concerns rõ ràng
- ✅ Log tự động qua middleware
- ✅ Repository có thể reuse
- ✅ Dễ test (mock repository)
- ✅ Dễ swap API provider

## 🔧 Cách sử dụng

### 1. Thêm middleware mới:

```javascript
// http-client.js
const authMiddleware = {
    request: (config) => {
        config.headers.Authorization = `Bearer ${token}`;
        return config;
    }
};

const client = new HttpClient();
client.use(authMiddleware);
```

### 2. Thêm endpoint mới:

```javascript
// shopify.repository.js
async getProducts() {
    const url = this.buildUrl('/products');
    return await this.client.get(url);
}
```

### 3. Sử dụng trong service:

```javascript
// products.service.js
import { shopifyRepository } from "../../repositories/shopify.repository.js";

export async function getProducts() {
    const response = await shopifyRepository.getProducts();
    // Business logic here
    return response.products;
}
```

## 🚀 Roadmap tiếp theo

### Phase 2 (Tuần tới):
- [ ] Dependency Injection Pattern
- [ ] Adapter Pattern cho PayPal ↔ Shopify
- [ ] Observer Pattern thay CustomEvent

### Phase 3:
- [ ] Strategy Pattern cho checkout flows
- [ ] State Machine cho order lifecycle
- [ ] Builder Pattern cho complex objects

## 📚 Tài liệu tham khảo

- [Middleware Pattern](https://www.patterns.dev/posts/middleware-pattern)
- [Repository Pattern](https://martinfowler.com/eaaCatalog/repository.html)
- [Separation of Concerns](https://en.wikipedia.org/wiki/Separation_of_concerns)

