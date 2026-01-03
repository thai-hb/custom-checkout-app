/**
 * Helper functions để lấy shipping rates từ Shopify
 */

/**
 * Convert delivery info từ checkout form thành shipping payload
 * @param {Object} deliveryInfo - Delivery info từ form
 * @returns {Object} Shipping payload cho Shopify API
 */
function getParamsFromCheckoutPage(deliveryInfo) {
    return {
        'shipping_address[zip]': deliveryInfo.zip || '',
        'shipping_address[country]': deliveryInfo.countryCode || 'VN',
        'shipping_address[province]': deliveryInfo.provinceCode || '',
    };
}

/**
 * Convert PayPal shipping address thành shipping payload
 * @param {Object} shippingAddress - Shipping address từ PayPal
 * @returns {Object} Shipping payload cho Shopify API
 */
function getParamsFromPaypal(shippingAddress) {
    return {
        'shipping_address[zip]': shippingAddress.postalCode || '',
        'shipping_address[country]': shippingAddress.countryCode || 'VN',
        'shipping_address[province]': shippingAddress.state || '',
    };
}

export const convertShippingData = {
    getParamsFromCheckoutPage,
    getParamsFromPaypal
}
