import { httpClient } from "../http-client.js";

/**
 * Shopify Repository
 * Handles all Shopify API calls via App Proxy
 */
class ShopifyRepository {
    constructor(client) {
        this.client = client;
        this.baseUrl = '/apps/app-proxy';
    }

    /**
     * Get shop parameter
     */
    getShopParam() {
        return window.Shopify?.shop || '';
    }

    /**
     * Build URL with shop parameter
     */
    buildUrl(path) {
        const shop = this.getShopParam();
        return `${this.baseUrl}${path}?shop=${shop}`;
    }

    /**
     * Create Draft Order
     */
    async createDraftOrder(orderData) {
        const url = this.buildUrl('/orders/create-draft-order');
        return await this.client.post(url, { orderData });
    }

    /**
     * Update Draft Order
     */
    async updateDraftOrder(draftOrderId, orderData) {
        const url = this.buildUrl('/orders/update-draft-order');
        return await this.client.post(url, { 
            draftOrderId, 
            orderData 
        });
    }

    /**
     * Complete Draft Order
     */
    async completeDraftOrder(draftOrderId) {
        const url = this.buildUrl('/orders/complete-draft-order');
        const payload = {
            id: draftOrderId,
            sourceName: 'Paypal',
        };
        return await this.client.post(url, payload);
    }

    /**
     * Create Order
     */
    async createOrder(orderData) {
        const url = this.buildUrl('/orders/create-order');
        return await this.client.post(url, { orderData });
    }

    /**
     * Get Discount Codes
     */
    async getDiscountCodes(code) {
        const url = this.buildUrl('/discounts/get-discount-codes');
        const payload = {
            limit: 10,
            query: `method:code AND title:${code}*`,
        };
        return await this.client.post(url, payload);
    }

    /**
     * Create Customer
     * @param {Object} customerData 
     * @returns {Promise<Object>} Created customer response
     */
    async createCustomer(customerData) {
        const url = this.buildUrl('/customers/create');
        return await this.client.post(url, { customerData });
    }
}

// Export singleton instance
export const shopifyRepository = new ShopifyRepository(httpClient);

