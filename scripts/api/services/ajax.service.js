import shopifyApi from "scripts/api/shopifyApi.js";

/**
 * Cart Service - Tất cả API calls liên quan đến cart
 */
export const cartService = {
  /**
   * Thêm item(s) vào cart
   * @param {string|Array} variantIdOrItems - Variant ID đơn hoặc array of items [{id, quantity, properties}]
   * @param {number} quantity - Số lượng (chỉ dùng khi truyền variantId đơn)
   * @returns {Promise<Object>} Response data
   */
  async addToCart(variantIdOrItems, quantity) {
    let items;

    // Nếu truyền vào là array → dùng luôn
    if (Array.isArray(variantIdOrItems)) {
      items = variantIdOrItems;
    }
    // Nếu truyền vào là variantId đơn → wrap thành array
    else {
      items = [
        {
          id: variantIdOrItems,
          quantity: Number(quantity),
        },
      ];
    }

    const { data } = await shopifyApi.post('cart/add.js', { items });
    return data;
  },

  /**
   * Update số lượng item trong cart
   * @param {Object} updates - Object chứa variant_id: quantity
   * @returns {Promise<Object>} Response data
   */
  async updateCart(updates) {
    const { data } = await shopifyApi.post('cart/update.js', { updates });
    return data;
  },

  /**
   * Lấy toàn bộ cart hiện tại
   * @returns {Promise<Object>} Cart data
   */
  async getCart() {
    const { data } = await shopifyApi.get('cart.js');
    return data;
  },

  /**
   * Clear toàn bộ cart
   * @returns {Promise<Object>} Response data
   */
  async clearCart() {
    const { data } = await shopifyApi.post('cart/clear.js');
    return data;
  },

  /**
   * Get all shipping rates for given address
   * @param {Object} shippingPayload - Shipping address parameters
   * @returns {Promise<Array>} Array of shipping rates
   */
  async getAllShippingRates(shippingPayload) {
    // Prepare shipping rates
    await shopifyApi.post(`cart/prepare_shipping_rates.json?${new URLSearchParams(shippingPayload)}`);

    // Wait for Shopify to process (2-3 seconds)
    await new Promise(resolve => setTimeout(resolve, 2500));

    // Get shipping rates
    const { data } = await shopifyApi.get(`cart/async_shipping_rates.json?${new URLSearchParams(shippingPayload)}`);
    return data.shipping_rates || [];
  },

  /**
   * Restore lại originalCart sau khi thanh toán xong
   * @param {Object} originalCart - Cart gốc trước khi click PayPal button
   */
  async restoreOriginalCart(originalCart) {
    try {
      // Nếu originalCart rỗng → clear cart thôi
      if (!originalCart?.items?.length) {
        await this.clearCart();
        return;
      }

      // 1. Clear cart hiện tại
      await this.clearCart();

      // 2. Add tất cả items trong 1 lần gọi API
      const itemsToRestore = originalCart.items.map(item => ({
        id: item.variant_id,
        quantity: item.quantity,
        properties: item.properties || {}
      }));

      await this.addToCart(itemsToRestore);

    } catch (error) {
      console.error('❌ Error restoring original cart:', error);
      // Không throw error để không block redirect
    }
  }
};