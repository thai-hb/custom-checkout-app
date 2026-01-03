import { shopifyRepository } from "scripts/api/repositories/shopify.repository.js";

/**
 * Create Customer in Shopify
 * @param {Object} params - Customer creation parameters
 * @param {Object} params.customerData - Customer data
 * @param {string} params.customerData.email - Customer email (required)
 * @param {string} [params.customerData.firstName] - Customer first name
 * @param {string} [params.customerData.lastName] - Customer last name
 * @param {string} [params.customerData.phone] - Customer phone (E.164 format)
 * @param {boolean} [params.customerData.acceptsMarketing] - Marketing consent
 * @returns {Promise<Object>} Created customer response
 * @throws {Error} If customer creation fails
 */
export async function createCustomer({ customerData }) {
    try {
        // Validate required fields
        if (!customerData) {
            throw new Error('Customer data is required');
        }

        if (!customerData.email) {
            throw new Error('Customer email is required');
        }

        const response = await shopifyRepository.createCustomer(customerData);

        if (response.success) {
            console.log('✅ Customer created in Shopify:', response);
            return response;
        } else {
            console.error('❌ Failed to create customer:', response.error);
            throw new Error(response.error?.message || 'Failed to create customer');
        }
    } catch (error) {
        console.error('❌ Error in createCustomer:', error);
        throw error;
    }
}

