import { gatewayRepository } from "../../repositories/gateway.repository.js";
import { convertCartPayload } from "../../../utils/parser-data/gateway.parser.js";

export async function createOrderPaypal(data) {
    // do cái final_price đang là cái sau khi được apply discount, mà giá của discount thì được tính ở total_discount rồi
    // sau chạy work thì sẽ nhờ a Hải đổi lại biến từ final_price thành original_price sau
    let itemData = convertCartPayload({ itemCarts: data.items, dataAllCart: data });
    let newItems = itemData.items.map(item => ({
        ...item,
        final_price: item.original_price,
    }));
    let payload = {
        ...itemData,
        items: newItems,
    };
    if (data.tax_price) {
        payload = {
            ...payload,
            tax_price: data.tax_price,
            shipping_price: data.shipping_price,
            total_discount: data.total_discount,
        };
    }
    // send data to my gateway server to create order paypal
    try {
        let response = await gatewayRepository.createPayPalOrder(payload);
        return response.data;
    } catch (error) {
        console.error('❌ Error in serverCreateOrderPaypal:', error);
        throw error;
    }
}

export async function updateOrderPaypal({ cartData, currentDraftOrder }) {
    let itemData = convertCartPayload({ itemCarts: cartData.items, dataAllCart: cartData });
    let newItems = itemData.items.map(item => ({
        ...item,
        final_price: item.original_price,
    }));
    let payload = {
        orderID: cartData.orderID,
        ...itemData,
        items: newItems,
        "shipping_price": parseFloat(currentDraftOrder.totalShippingPriceSet.shopMoney.amount),
        "tax_price": parseFloat(currentDraftOrder.totalTaxSet.shopMoney.amount),
        "total_discount": parseFloat(currentDraftOrder.totalDiscountsSet.shopMoney.amount),
    };
    // send data to my gateway server to update order paypal
    try {
        let response = await gatewayRepository.updatePayPalOrder(payload);
        return response.data;
    } catch (error) {
        console.error('❌ Error in updateOrderPaypal:', error);
        throw error;
    }
}

export async function captureOrderPaypal(data) {
    let response = await gatewayRepository.capturePayPalOrder(data.orderID);
    console.log('responseSentoMyServert: ', response);
    console.log('✅ Payment đã được capture thành công!')

    return response;
}
