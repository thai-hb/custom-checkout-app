import { shopifyRepository } from "../../repositories/shopify.repository.js";
import { convertOrderData } from "../../../utils/parser-data/shopify.parser.js";

export async function createOrder(data) {
    try {
        let convertedOrder = convertOrderData(data);
        const response = await shopifyRepository.createOrder(convertedOrder);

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