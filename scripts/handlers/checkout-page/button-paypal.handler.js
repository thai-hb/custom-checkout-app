import { cartService } from "scripts/api/services/ajax.service.js";
import { appShopifyService } from "scripts/api/services/app-shopify/index.js";
import { gatewayController } from "scripts/api/services/server-gateway/index.js";
import { paypalToShopify } from "scripts/utils/parser-data/shopify.parser.js";

export function createPaypalCallbackCheckoutForms(source) {
    // currentDraftOrder được tạo ở trong renderCheckoutPage
    let hasPatched = false;
    return {
        onClick(data, actions) {
            // Get delivery form
            const deliveryForm = document.querySelector('#deliveryForm');
            if (!deliveryForm) {
                console.warn('⚠️ Delivery form not found');
                alert('⚠️ Không tìm thấy form giao hàng');
                return actions.reject(); // ✅ Dùng actions.reject()
            }

            // Address fields to check
            const addressFields = [
                { name: 'countryCode', type: 'select' },
                { name: 'address1', type: 'input' },
                { name: 'city', type: 'input' },
                { name: 'provinceCode', type: 'input' },
                { name: 'zip', type: 'input' }
            ];

            // Check if all address fields are filled
            const allFilled = addressFields.every(({ name, type }) => {
                const field = deliveryForm.querySelector(`${type}[name="${name}"]`);
                return field && field.value.trim() !== '';
            });

            if (!allFilled) {
                setTimeout(() => {
                    alert('⚠️ Vui lòng điền đầy đủ thông tin địa chỉ');
                }, 100);
                return actions.reject(); // ✅ Dùng actions.reject()
            } else {
                // All address fields are filled, allow PayPal popup
                return actions.resolve(); // ✅ Dùng actions.resolve()
            }
        },
        // async onShippingAddressChange(data, actions) {
        //     console.log(`🔵 [onShippingAddressChange] Source: ${source}`);

        //     // ✅ Chỉ patch lần đầu tiên khi popup mở
        //     if (!hasPatched) {
        //         try {
        //             // Get delivery info from checkout form
        //             const deliveryInfo = window.getDeliveryInfo();

        //             if (!deliveryInfo || !deliveryInfo.address) {
        //                 console.warn('⚠️ No delivery info, using PayPal default');
        //                 return actions.resolve();
        //             }

        //             console.log('📦 Patching PayPal with checkout address:', deliveryInfo);

        //             // Patch PayPal order với address từ checkout form
        //             let dataUpdated = await actions.order.patch([
        //                 {
        //                     op: 'add',
        //                     path: "/purchase_units/@reference_id=='default'/shipping/address",
        //                     value: {
        //                         address_line_1: deliveryInfo?.address,
        //                         address_line_2: deliveryInfo?.apartment || '',
        //                         admin_area_2: deliveryInfo?.city,
        //                         admin_area_1: deliveryInfo?.ward || '',
        //                         postal_code: parseInt(deliveryInfo?.postal_code),
        //                         country_code: deliveryInfo?.country || 'VN'
        //                     }
        //                 },
        //                 {
        //                     op: 'add',
        //                     path: "/purchase_units/@reference_id=='default'/shipping/name",
        //                     value: {
        //                         full_name: `${deliveryInfo?.first_name} ${deliveryInfo?.last_name}`
        //                     }
        //                 }
        //             ]);
        //             console.log("onShippingAddressChange dataUpdated: ", dataUpdated);
        //             hasPatched = true;
        //             console.log('✅ Address patched successfully');

        //         } catch (error) {
        //             console.error('❌ Error patching address:', error);
        //         }
        //     }

        //     // Always resolve để accept address
        //     return actions.resolve();
        // },

        async createOrder(data, actions) {
            try {
                // Truyền source vào để xử lý logic khác nhau
                let dataOrderPaypal = await gatewayController.createOrderPaypal(window.currentCart);
                return dataOrderPaypal.id;
            } catch (error) {
                console.error(`❌ [${source}] Lỗi createOrder:`, error.message);
                throw error;
            }
        },

        async onApprove(data, actions) {
            try {
                //#region capture order paypal
                let captureOrderResponse = await gatewayController.captureOrderPaypal({ orderID: data.orderID });
                let payerPaypal = captureOrderResponse.data.payer;
                // create customer in shopify
                let customerShopify = paypalToShopify.toCustomer(payerPaypal);
                let customerResponse = await appShopifyService.createCustomer({ customerData: customerShopify });
                // update customer infor in draft order
                console.log('customerResponse: ', customerResponse);
                if (customerResponse.success) {
                    await appShopifyService.updateDraftOrder({
                        draftOrderId: window.currentDraftOrder.id,
                        draftOrderInput: {
                            purchasingEntity: {
                                customerId: customerResponse.data.customer.id
                            }
                        }
                    });
                }
                if (captureOrderResponse) {
                    let draftOrderResponse = await appShopifyService.completeDraftOrder({ draftOrderId: window.currentDraftOrder.id });
                    if (draftOrderResponse.success) {
                        window.currentOrderShopify = draftOrderResponse.data.draftOrder.order;
                        localStorage.setItem('orderPaypalId', data.orderID.toString());
                        localStorage.setItem('orderShopify', JSON.stringify(window.currentOrderShopify));
                    }

                    await cartService.clearCart();

                    const url = new URL("https://lattex-store.myshopify.com/pages/thank-your-order");

                    // Extract numeric Shopify order ID from GID for public endpoint
                    let orderIdNumeric = '';
                    if (window.currentOrderShopify && window.currentOrderShopify.id) {
                        const match = window.currentOrderShopify.id.match(/\/Order\/(\d+)/);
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