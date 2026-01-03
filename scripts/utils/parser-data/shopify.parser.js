/**
 * @fileoverview Shopify data parsers - Convert data from various sources to Shopify format
 * Follows toX() pattern with type safety, immutability, single responsibility, and modularity
 */

/**
 * @typedef {Object} CartItem
 * @property {string} id
 * @property {number} quantity
 * @property {string} sku
 * @property {string} title
 */

/**
 * @typedef {Object} CartData
 * @property {CartItem[]} items
 */

/**
 * @typedef {Object} ShippingRate
 * @property {string} price
 * @property {string} code
 */

/**
 * @typedef {Object} ShippingPayload
 * @property {string} [provinceCode]
 * @property {string} [countryCode]
 * @property {string} [address1]
 * @property {string} [city]
 * @property {string} [zip]
 * @property {string} ['shipping_address[country]']
 * @property {string} ['shipping_address[province]']
 * @property {string} ['shipping_address[zip]']
 */

/**
 * @typedef {Object} ShippingInfo
 * @property {ShippingPayload} shippingPayload
 * @property {ShippingRate} shippingRate
 */

/**
 * @typedef {Object} DraftOrderUpdateData
 * @property {ShippingInfo} [shippingInfor]
 * @property {string} [email]
 * @property {string[]} [discountCodes]
 * @property {boolean} [acceptAutomaticDiscounts]
 */

/**
 * @typedef {Object} DraftOrderPayloadParams
 * @property {CartData} [cartData]
 * @property {'create'|'update'} [type]
 * @property {DraftOrderUpdateData} [dataUpdate]
 * @property {Object} [currentDraftOrder]
 * @property {'checkout-form'|'paypal-form'} [form]
 */

/**
 * @typedef {Object} PayPalPayer
 * @property {string} emailAddress
 * @property {Object} name
 * @property {string} name.givenName
 * @property {string} name.surname
 */

/**
 * @typedef {Object} ShopifyLineItem
 * @property {string} variantId
 * @property {number} quantity
 * @property {string} sku
 * @property {string} title
 */

/**
 * @typedef {Object} ShopifyShippingAddress
 * @property {string} [address1]
 * @property {string} [address2]
 * @property {string} [city]
 * @property {string} [company]
 * @property {string} countryCode
 * @property {string} [firstName]
 * @property {string} [lastName]
 * @property {string} [phone]
 * @property {string} [province]
 * @property {string} [provinceCode]
 * @property {string} [zip]
 */

/**
 * @typedef {Object} ShopifyShippingLine
 * @property {number} price
 * @property {string} title
 */

/**
 * @typedef {Object} ShopifyDraftOrderInput
 * @property {ShopifyLineItem[]} [lineItems]
 * @property {string} [email]
 * @property {string} [phone]
 * @property {ShopifyShippingAddress} [shippingAddress]
 * @property {ShopifyShippingAddress} [billingAddress]
 * @property {string} [presentmentCurrencyCode]
 * @property {Object[]} [customAttributes]
 * @property {Object[]} [metafields]
 * @property {string} [note]
 * @property {string[]} [tags]
 * @property {string} [sourceName]
 * @property {boolean} [visibleToCustomer]
 * @property {boolean} [taxExempt]
 * @property {boolean} [acceptAutomaticDiscounts]
 * @property {boolean} [allowDiscountCodesInCheckout]
 * @property {ShopifyShippingLine} [shippingLine]
 * @property {string[]} [discountCodes]
 */

/**
 * @typedef {Object} ShopifyCustomerInput
 * @property {string} email
 * @property {string} [firstName]
 * @property {string} [lastName]
 * @property {string} [phone]
 */

// ========== HELPER FUNCTIONS - Single Responsibility ==========

/**
 * Convert cart items to Shopify line items (IMMUTABLE)
 * @param {CartItem[]} items - Cart items to convert
 * @returns {ShopifyLineItem[]} New array of Shopify line items
 */
function convertLineItems(items) {
    if (!Array.isArray(items)) {
        return [];
    }
    
    return items.map((item) => ({
        variantId: `gid://shopify/ProductVariant/${item.id}`,
        quantity: item.quantity,
        sku: item.sku || '',
        title: item.title || '',
    }));
}

/**
 * Convert shipping payload to Shopify shipping address (IMMUTABLE)
 * @param {ShippingPayload} shippingPayload - Shipping payload from form
 * @param {'checkout-form'|'paypal-form'} [form='checkout-form'] - Form type
 * @returns {ShopifyShippingAddress} New shipping address object
 */
function convertShippingAddress(shippingPayload, form = 'checkout-form') {
    if (!shippingPayload || typeof shippingPayload !== 'object') {
        return {};
    }

    if (form === 'checkout-form' && shippingPayload.provinceCode) {
        // Checkout form has structured data
        return {
            countryCode: shippingPayload.countryCode || '',
            province: shippingPayload.province || '',
            provinceCode: shippingPayload.provinceCode || '',
            address1: shippingPayload.address1 || '',
            address2: shippingPayload.address2 || '',
            city: shippingPayload.city || '',
            zip: shippingPayload.zip || '',
            firstName: shippingPayload.firstName || '',
            lastName: shippingPayload.lastName || '',
            phone: shippingPayload.phone || '',
        };
    }

    // PayPal form has nested keys
    return {
        countryCode: shippingPayload['shipping_address[country]'] || '',
        province: shippingPayload['shipping_address[province]'] || '',
        zip: shippingPayload['shipping_address[zip]'] || '',
    };
}

/**
 * Convert shipping rate to Shopify shipping line (IMMUTABLE)
 * @param {ShippingRate} shippingRate - Shipping rate object
 * @returns {ShopifyShippingLine} New shipping line object
 */
function convertShippingLine(shippingRate) {
    if (!shippingRate || typeof shippingRate !== 'object') {
        return { price: 0, title: '' };
    }

    return {
        price: parseFloat(shippingRate.price) || 0,
        title: shippingRate.code || '',
    };
}

/**
 * Build shipping information for draft order (IMMUTABLE)
 * @param {ShippingInfo} shippingInfo - Shipping information
 * @param {'checkout-form'|'paypal-form'} [form='checkout-form'] - Form type
 * @returns {Object} New object with shippingAddress and shippingLine
 */
function buildShippingInfo(shippingInfo, form = 'checkout-form') {
    if (!shippingInfo || !shippingInfo.shippingPayload || !shippingInfo.shippingRate) {
        return {};
    }

    return {
        shippingAddress: convertShippingAddress(shippingInfo.shippingPayload, form),
        shippingLine: convertShippingLine(shippingInfo.shippingRate),
    };
}

/**
 * Build draft order input for update operation (IMMUTABLE)
 * @param {DraftOrderUpdateData} dataUpdate - Update data
 * @param {'checkout-form'|'paypal-form'} [form='checkout-form'] - Form type
 * @returns {ShopifyDraftOrderInput} New draft order input object
 */
function buildUpdateDraftOrderInput(dataUpdate, form = 'checkout-form') {
    if (!dataUpdate || typeof dataUpdate !== 'object') {
        return {};
    }

    const result = { ...dataUpdate };

    // Handle shipping information separately
    if (dataUpdate.shippingInfor) {
        const shippingInfo = buildShippingInfo(dataUpdate.shippingInfor, form);
        Object.assign(result, shippingInfo);
        delete result.shippingInfor; // Remove original key
    }

    return result;
}

/**
 * Build draft order input for create operation (IMMUTABLE)
 * @param {CartData} cartData - Cart data
 * @returns {ShopifyDraftOrderInput} New draft order input object
 */
function buildCreateDraftOrderInput(cartData) {
    if (!cartData || !cartData.items) {
        throw new Error('Cart data with items is required for creating draft order');
    }

    return {
        lineItems: convertLineItems(cartData.items),
        // TODO: Replace hardcoded values with actual form data
        email: "john.doe@example.com",
        phone: "+84377241629",
        shippingAddress: {
            address1: "Vietnam Main Street",
            address2: "",
            city: "Hanoi",
            company: "",
            countryCode: "VN",
            firstName: "John",
            lastName: "Doe",
            phone: "+84377241629",
            province: "Hanoi",
            provinceCode: "HN",
            zip: "100000",
        },
        billingAddress: {
            address1: "Vietnam Main Street",
            address2: "",
            city: "Hanoi",
            company: "",
            countryCode: "VN",
            firstName: "John",
            lastName: "Doe",
            phone: "+84377241629",
            province: "Hanoi",
            provinceCode: "HN",
            zip: "100000",
        },
        presentmentCurrencyCode: "USD",
        customAttributes: [
            {
                key: "paypal_order_id",
                value: "8RV12345ABC67890",
            }
        ],
        metafields: [
            {
                namespace: "paypal",
                key: "order_id",
                type: "single_line_text_field",
                value: "8RV12345ABC67890",
            }
        ],
        note: "Order paid via PayPal. PayPal Order ID: 8RV12345ABC67890",
        tags: ["paypal", "custom-checkout", "test-order"],
        sourceName: "custom-paypal-checkout",
        visibleToCustomer: true,
        taxExempt: false,
        acceptAutomaticDiscounts: false,
        allowDiscountCodesInCheckout: false,
    };
}

// ========== MAIN CONVERTER FUNCTIONS ==========

/**
 * Convert form data to Shopify draft order payload (IMMUTABLE)
 * Follows toX() pattern with type safety and immutability
 * @param {DraftOrderPayloadParams} params - Conversion parameters
 * @returns {ShopifyDraftOrderInput} New draft order input object (never mutates input)
 * @throws {Error} If required data is missing
 */
function convertDraftOrderPayload({ cartData, type = 'create', dataUpdate, form = 'checkout-form' }) {
    if (type === 'update') {
        return buildUpdateDraftOrderInput(dataUpdate, form);
    }

    if (type === 'create') {
        return buildCreateDraftOrderInput(cartData);
    }

    throw new Error(`Invalid draft order type: ${type}. Must be 'create' or 'update'`);
}

/**
 * Convert PayPal payer data to Shopify customer input (IMMUTABLE)
 * Follows toX() pattern with type safety and immutability
 * @param {PayPalPayer} payer - PayPal payer object
 * @returns {ShopifyCustomerInput} New customer input object (never mutates input)
 * @throws {Error} If payer data is invalid
 */
function convertCustomer(payer) {
    if (!payer || typeof payer !== 'object') {
        throw new Error('Payer object is required');
    }

    if (!payer.emailAddress) {
        throw new Error('Payer emailAddress is required');
    }

    if (!payer.name || typeof payer.name !== 'object') {
        throw new Error('Payer name object is required');
    }

    return {
        email: payer.emailAddress,
        firstName: payer.name.givenName || '',
        lastName: payer.name.surname || '',
    };
}

// ========== EXPORTS - Modular API ==========

/**
 * PayPal to Shopify converter
 * Converts data from PayPal/Gateway server to Shopify format
 */
export const paypalToShopify = {
    /**
     * Convert PayPal payer to Shopify customer
     * @param {PayPalPayer} payer - PayPal payer object
     * @returns {ShopifyCustomerInput} Shopify customer input
     */
    toCustomer: convertCustomer,
};

/**
 * Form to Shopify converter
 * Converts data from browser/form to Shopify format
 */
export const formToShopify = {
    /**
     * Convert form data to Shopify draft order
     * @param {DraftOrderPayloadParams} params - Conversion parameters
     * @returns {ShopifyDraftOrderInput} Shopify draft order input
     */
    toDraftOrder: convertDraftOrderPayload,
};

// ========== LEGACY EXPORTS (for backward compatibility) ==========

/**
 * @deprecated Use paypalToShopify.toCustomer() instead
 * Convert PayPal order data to Shopify order format
 */
export function convertOrderData(data) {
    // Legacy function - keeping for backward compatibility
    // This should be refactored to use paypalToShopify pattern
    let dataPaypal = data.data;
    let cartPaypal = data.cart;
    let shippingInfor = data.data.purchaseUnits[0].shipping;
    const fullName = shippingInfor.name.fullName?.trim() || "";
    const parts = fullName.split(/\s+/);

    const lastNameFromFull = parts.pop() || "";
    const firstNameFromFull = parts.join(" ") || "";
    let orderCreateOrderInputShopify = {
        financialStatus: 'PAID',
        lineItems: cartPaypal.items.map((item) => {
            let lineItem = {
                variantId: `gid://shopify/ProductVariant/${item.id}`,
                quantity: item.quantity,
                variantTitle: item.title,
                sku: item.sku,
            }
            return lineItem;
        }),
        presentmentCurrency: cartPaypal.currency,
        processedAt: dataPaypal.purchaseUnits[0].payments?.captures[0]?.createTime ?? new Date().toISOString(),

        shippingAddress: {
            address1: shippingInfor.address.addressLine1,
            city: shippingInfor.address.adminArea2,
            countryCode: shippingInfor.address.countryCode,
            firstName: shippingInfor.name?.givenName || firstNameFromFull,
            lastName: shippingInfor.name?.surname || lastNameFromFull,
            zip: shippingInfor.address.postalCode,
        },
        customer: {
            toUpsert: {
                addresses: [
                    {
                        address1: "",
                        address2: "",
                        city: "",
                        company: "",
                        country: "VN",
                        firstName: "",
                        lastName: "",
                        phone: "+84377241629",
                        province: "",
                        zip: "",
                    },
                ],
                email: "walter.thaiho@gmail.com",
                firstName: "Ho",
                lastName: "Thai",
                multipassIdentifier: "1234567890",
                note: "Note",
                phone: "+84377241628",
                tags: ["tag1", "tag2"],
                taxExempt: true,
            },
        },
        discountCode: {
            itemFixedDiscountCode: {
                amountSet: {
                    shopMoney: {
                        amount: 10,
                        currencyCode: "USD",
                    }
                },
                code: "DISCOUNT_CODE",
            },
        },
        email: "thai@gmail.com",
        metafields: [
            {
                key: "key",
                namespace: "namespace",
                type: "single_line_text_field",
                value: "value",
            }
        ],
        name: "#order_number",
        note: "Note",
        phone: "+84377241629",
        poNumber: "1234567890",
        referringSite: "https://chatgpt.com/",
        shippingLines: [
            {
                code: "FEE_SHIPPING",
                priceSet: {
                    shopMoney: {
                        amount: 10,
                        currencyCode: "USD",
                    }
                },
                source: "shopify",
                taxLines: [
                    {
                        priceSet: {
                            shopMoney: {
                                amount: 12,
                                currencyCode: "USD",
                            }
                        },
                        rate: 10,
                        title: "Tax 10",
                    }
                ],
                title: "Fee Shipping 1000",

            }
        ],
        sourceIdentifier: "source_identifier",
        sourceName: "source_name",
        sourceUrl: "https://chatgpt.com/",
        tags: ["tag1", "tag2"],
        taxesIncluded: true,
        taxLines: [
            {
                priceSet: {
                    shopMoney: {
                        amount: 12,
                        currencyCode: "USD",
                    }
                },
                rate: 9,
                title: "Tax 10 rate",
            }
        ],
        test: true,
        transactions: [
            {
                amountSet: {
                    shopMoney: {
                        amount: 9,
                        currencyCode: "USD",
                    }
                },
                gateway: "paypal",
                kind: "CAPTURE",
                status: "SUCCESS",
            }
        ]
    }
    console.log('orderCreateOrderInputShopify: ', orderCreateOrderInputShopify)
    return orderCreateOrderInputShopify;
}
