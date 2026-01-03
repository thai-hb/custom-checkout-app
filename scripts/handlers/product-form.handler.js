import { getItemCartDataShopify } from "scripts/utils/cart.helper.js";
import {
    convertShippingData,
} from "scripts/utils/parser-data/shipping.parser.js";
import { gatewayController } from "scripts/api/services/server-gateway/index.js";
import { appShopifyService } from "scripts/api/services/app-shopify/index.js";
import { formToShopify } from "scripts/utils/parser-data/shopify.parser.js";
import { cartService } from "scripts/api/services/ajax.service.js";
// Factory function để tạo callbacks riêng cho mỗi button
export function createPaypalCallbackProductForms(source) {
    let sharedData = {};
    return {
        async onShippingAddressChange(data, actions) {
            const shippingAddress = data.shippingAddress;

            try {
                // ✅ Convert PayPal address thành shipping payload
                const shippingPayload = convertShippingData.getParamsFromPaypal(shippingAddress);

                // ✅ Lấy shipping rates từ Shopify (dùng helper function chung)
                const shippingRates = await cartService.getAllShippingRates(shippingPayload);
                let selectedRate = shippingRates[0];
                let shippingPrice = shippingRates[0].price;
                // Kiểm tra có shipping rate không
                if (!selectedRate) {
                    return actions.reject(); // Không ship đến địa chỉ này
                }

                let convertedDraftOrder = formToShopify.toDraftOrder({
                    type: 'update',
                    dataUpdate: { shippingInfor: { shippingPayload, shippingRate: selectedRate } },
                    form: 'paypal-form'
                });
                let updatedDraftOrderResponse = await appShopifyService.updateDraftOrder({
                    draftOrderId: sharedData.currentDraftOrder.id,
                    draftOrderInput: convertedDraftOrder
                });
                if (updatedDraftOrderResponse.success) {
                    sharedData.currentDraftOrder = updatedDraftOrderResponse.data.draftOrder;
                }

                let newItemData = {
                    orderID: sharedData.dataOrderPaypal.id,
                    ...sharedData.currentCart,
                    "shipping_price": shippingPrice,
                }
                let dataOrderPaypal = await gatewayController.updateOrderPaypal({ cartData: newItemData, currentDraftOrder: sharedData.currentDraftOrder });
                sharedData = {
                    ...sharedData,
                    shipping_rate: selectedRate,
                    dataOrderPaypal: dataOrderPaypal,
                    updatedOrderPaypalPayload: newItemData,
                }
                return dataOrderPaypal.id;
            } catch (error) {
                console.error(`❌ [${source}] Lỗi onShippingAddressChange:`, error);
                return actions.reject();
            }
        },
        async createOrder(data, actions) {
            try {
                // Truyền source vào để xử lý logic khác nhau
                let { currentCart, originalCart } = await getItemCartDataShopify(source);
                let dataOrderPaypal = await gatewayController.createOrderPaypal(currentCart);
                let convertedDraftOrder = formToShopify.toDraftOrder({ cartData: currentCart, type: 'create' });

                let createdDraftOrderResponse = await appShopifyService.createDraftOrder({ draftOrderInput: convertedDraftOrder });
                if (createdDraftOrderResponse.success) {
                    sharedData.currentDraftOrder = createdDraftOrderResponse.data.draftOrder;
                }
                sharedData = {
                    ...sharedData,
                    currentCart: currentCart,
                    dataOrderPaypal: dataOrderPaypal,
                    originalCart: originalCart,
                }
                return dataOrderPaypal.id;
            } catch (error) {
                console.error(`❌ [${source}] Lỗi createOrder:`, error.message);
                throw error;
            }
        },

        async onApprove(data, actions) {
            try {
                //#region capture order paypal
                let captureOrderResponse = await gatewayController.captureOrderPaypal({ orderID: sharedData.updatedOrderPaypalPayload.orderID });

                if (captureOrderResponse) {
                    // let orderShopify = await createOrderShopify(captureOrderResponse);
                    let orderShopifyResponse = await appShopifyService.completeDraftOrder({ draftOrderId: sharedData.currentDraftOrder.id });
                    if (orderShopifyResponse.success) {
                        sharedData.currentDraftOrder = orderShopifyResponse.data.draftOrder;
                        localStorage.setItem('orderPaypalId', data.orderID.toString());
                        localStorage.setItem('orderShopify', JSON.stringify(sharedData.currentDraftOrder.order));
                    }

                    // ✅ Restore lại originalCart sau khi thanh toán thành công
                    await cartService.restoreOriginalCart(sharedData.originalCart);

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
                }
                //#endregion
                return captureOrderResponse.data;
            } catch (error) {
                console.error(`❌ [${source}] Lỗi onApprove:`, error);
                alert('❌ Có lỗi xảy ra khi xử lý thanh toán');
            }
        },

        onCancel(data) {
            alert('⚠️ Bạn đã hủy thanh toán');
        },

        onError(error) {
            console.error(`🔴 [onError] Source: ${source}`);
            console.error('❌ Error:', error);
            alert('❌ Có lỗi xảy ra: ' + (error.message || 'Unknown error'));
        }
    };
}