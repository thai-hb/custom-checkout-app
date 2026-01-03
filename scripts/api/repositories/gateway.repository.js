import { httpClient } from "../http-client.js";

/**
 * Gateway Repository
 * Handles all Gateway API calls (PayPal, etc)
 */
class GatewayRepository {
    constructor(client) {
        this.client = client;
        this.baseUrl = 'https://haitest.dropnoxe.com/api/stores/public/payments';
    }

    /**
     * Create PayPal Order
     */
    async createPayPalOrder(orderData) {
        const url = `${this.baseUrl}/shopify-create-order`;
        return await this.client.post(url, orderData);
    }

    /**
     * Update PayPal Order
     */
    async updatePayPalOrder(orderData) {
        const url = `${this.baseUrl}/shopify-patch-order`;
        return await this.client.post(url, orderData);
    }

    /**
     * Capture PayPal Order
     */
    async capturePayPalOrder(orderID) {
        const url = `${this.baseUrl}/shopify-capture-order`;
        return await this.client.post(url, { orderID });
    }
}

// Export singleton instance
export const gatewayRepository = new GatewayRepository(httpClient);

