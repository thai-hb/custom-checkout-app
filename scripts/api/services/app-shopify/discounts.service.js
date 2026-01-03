import { shopifyRepository } from "../../repositories/shopify.repository.js";

export async function getDiscountCodes(code) {
    try {
        const response = await shopifyRepository.getDiscountCodes(code);

        if (response.success) {
            console.log('✅ Discount codes:', response);
            return response;
        } else {
            console.error('❌ Failed to get discount codes:', response.error);
            throw new Error(response.error);
        }
    } catch (error) {
        console.error('❌ Error in getDiscountCodes:', error);
        throw error;
    }
}