import { shopifyRepository } from "../../repositories/shopify.repository.js";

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

export async function updateDraftOrder({ draftOrderId, draftOrderInput }) {
    try {
        const response = await shopifyRepository.updateDraftOrder(draftOrderId, draftOrderInput);

        if (response.success) {
            console.log('✅ Order updated in Shopify:', response);
            return response;
        } else {
            console.error('❌ Failed to update order:', response.error);
            throw new Error(response.error);
        }
    } catch (error) {
        console.error('❌ Error in updateDraftOrderShopify:', error);
        throw error;
    }
}

export async function completeDraftOrder({ draftOrderId }) {
    try {
        const response = await shopifyRepository.completeDraftOrder(draftOrderId);

        if (response.success) {
            console.log('✅ Order completed in Shopify:', response);
            return response;
        } else {
            console.error('❌ Failed to complete order:', response.error);
            throw new Error(response.error);
        }
    } catch (error) {
        console.error('❌ Error in completeDraftOrderShopify:', error);
        throw error;
    }
}
