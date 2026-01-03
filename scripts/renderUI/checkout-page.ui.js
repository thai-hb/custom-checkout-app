import { cartService } from "scripts/api/services/ajax.service.js";
import { appShopifyService } from "scripts/api/services/app-shopify/index.js";
import { setupCheckoutPageHandlers, getAndDispatchDeliveryInfo } from "../handlers/checkout-page/form-data.handler.js";
import { formToShopify } from "scripts/utils/parser-data/shopify.parser.js";

/**
 * Format price from cents to dollars
 */
function formatPrice(cents) {
    if (!cents || cents === 0) return 'Free';
    return `$${(cents).toFixed(2)}`;
}

/**
 * Expose global functions for external access
 */
window.getDeliveryInfo = function () {
    return getAndDispatchDeliveryInfo();
};

/**
 * Expose global function để lấy selected shipping rate
 */
window.getSelectedShippingRate = function () {
    const selectedRadio = document.querySelector('input[name="shipping_method"]:checked');
    if (!selectedRadio) {
        console.warn('⚠️ No shipping method selected');
        return null;
    }
F
    const rate = JSON.parse(selectedRadio.dataset.rate);
    const price = parseFloat(selectedRadio.dataset.price);

    return { rate, price };
};

/**
 * Update Order Summary UI with new values
 */
window.updateOrderSummary = function (values) {
    const formatPriceInner = (amount) => {
        if (amount === 0) return '0';
        return `$${parseFloat(amount).toFixed(2)}`;
    };

    if (values.subtotal !== undefined) {
        const subtotalEl = document.querySelector('#subtotal');
        if (subtotalEl) {
            subtotalEl.textContent = formatPriceInner(values.subtotal);
            subtotalEl.setAttribute('data-amount', values.subtotal);
        }
    }

    if (values.shipping !== undefined) {
        const shippingEl = document.querySelector('#shipping');
        if (shippingEl) {
            shippingEl.textContent = formatPriceInner(values.shipping);
            shippingEl.setAttribute('data-amount', values.shipping);
        }
    }

    if (values.discount !== undefined) {
        const discountEl = document.querySelector('#discount');
        if (discountEl) {
            discountEl.textContent = formatPriceInner(values.discount);
            discountEl.setAttribute('data-amount', values.discount);
        }
    }

    if (values.tax !== undefined) {
        const taxEl = document.querySelector('#tax');
        if (taxEl) {
            taxEl.textContent = formatPriceInner(values.tax);
            taxEl.setAttribute('data-amount', values.tax);
        }
    }

    if (values.total !== undefined) {
        const totalEl = document.querySelector('#total');
        if (totalEl) {
            totalEl.textContent = formatPriceInner(values.total);
            totalEl.setAttribute('data-amount', values.total);
        }
    }
    window.currentCart = {
        ...window.currentCart,
        total_discount: parseFloat(values.discount),
        shipping_price: parseFloat(values.shipping),
            tax_price: parseFloat(values.tax),
    }
};

/**
 * Render cart items in Order Summary UI
 */
function renderCartItems(cartItems) {
    const cartListContainer = document.querySelector('ul.divide-y.divide-neutral-200');

    if (!cartListContainer) {
        console.error('❌ Cart list container not found');
        return;
    }

    cartListContainer.innerHTML = '';

    cartItems.forEach((item) => {
        const itemHTML = `
            <li class="flex items-start gap-3 py-3">
                <div class="relative w-16 flex-shrink-0 lg:w-20" 
                style="
                width: 64px;
                border-radius: 12px;
                box-shadow: 0 1px 1.75px 0 rgba(0, 0, 0, .12), 0 -.5px 1.5px 0 rgba(0, 0, 0, .09), 0 3px 4px 0 rgba(0, 0, 0, .03);
                ">
                    <span 
                    style="
                        background-color: #333;
                        font-size: 12px;
                        width: 18px;
                        height: 18px;
                        border-radius: 4px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: white;
                        position: absolute;
                        top: -4px;
                        right: -4px;
                    "
                    >
                        ${item.quantity}
                    </span>
                    <img
                        alt="${item.product_title}"
                        loading="lazy"
                        width="64"
                        height="64"
                        decoding="async"
                        data-nimg="1"
                        class="aspect-square w-full rounded-md border bg-white object-cover"
                        src="${item.image || item.featured_image?.url || ''}"
                        style="color: transparent; inset: 0px;border-radius: 12px;"
                    >
                </div>
                <div class="flex-1">
                    <p class="line-clamp-2 text-sm font-semibold lg:text-base">
                        ${item.product_title}
                    </p>
                    ${item.variant_title && item.variant_title !== 'Default Title'
                ? `<div class="text-sm"><span>${item.variant_title}</span></div>`
                : ''}
                    <p class="text-end text-sm font-semibold md:text-base">
                        ${formatPrice(parseFloat(item.original_price) / 100)}
                    </p>
                </div>
            </li>
        `;
        cartListContainer.insertAdjacentHTML('beforeend', itemHTML);
    });
}

/**
 * Update Order Summary from current cart and draft order
 */
async function updateOrderSummaryFromCart() {
    try {
        let currentCart = window.currentCart;
        let currentDraftOrder = window.currentDraftOrder;
        if (!currentCart || !currentDraftOrder) return;

        renderCartItems(currentCart.items);

        window.updateOrderSummary({
            subtotal: currentDraftOrder.subtotalPriceSet.shopMoney.amount,
            discount: currentDraftOrder.totalDiscountsSet.shopMoney.amount,
            shipping: currentDraftOrder.totalShippingPriceSet.shopMoney.amount,
            tax: currentDraftOrder.totalTaxSet.shopMoney.amount,
            total: currentDraftOrder.totalPriceSet.shopMoney.amount
        });
    } catch (error) {
        console.error('❌ Error updating order summary from cart:', error);
    }
}

/**
 * Render shipping options with event handler
 */
function renderShippingOptions(shippingRates, handleShippingOptionChange) {
    const container = document.querySelector('#shipping-options-container');
    if (!container) {
        console.error('❌ Shipping options container not found');
        return;
    }

    container.innerHTML = '';

    if (!shippingRates || shippingRates.length === 0) {
        container.innerHTML = '<p class="text-sm text-gray-500">No shipping options available</p>';
        return;
    }

    shippingRates.forEach((rate, index) => {
        const isChecked = index === 0 ? 'checked' : '';
        const priceDisplay = rate.price === '0.00' ? 'FREE' : `$${rate.price}`;

        const optionHTML = `
            <label class="flex items-center justify-between rounded-lg border ${index === 0 ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'} p-4 cursor-pointer hover:border-gray-400">
                <div class="flex items-center gap-3">
                    <input
                        type="radio"
                        name="shipping_method"
                        value="${rate.code}"
                        data-price="${rate.price}"
                        data-rate='${JSON.stringify(rate)}'
                        ${isChecked}
                        class="h-5 w-5 text-blue-600 focus:ring-blue-500 shipping-option-radio"
                    >
                    <span class="font-medium text-gray-900">${rate.name}</span>
                </div>
                <span class="font-semibold text-gray-900">${priceDisplay}</span>
            </label>
        `;

        container.insertAdjacentHTML('beforeend', optionHTML);
    });

    container.parentElement.classList.remove('hidden');

    // Attach event listeners
    const radioButtons = container.querySelectorAll('.shipping-option-radio');
    radioButtons.forEach(radio => {
        radio.addEventListener('change', handleShippingOptionChange);
    });

    // Auto-trigger first option
    if (radioButtons.length > 0) {
        handleShippingOptionChange({ target: radioButtons[0] });
    }
}

/**
 * MAIN CHECKOUT PAGE RENDERER
 */
export default function renderCheckoutPage() {
    window.currentDraftOrder = null;

    /**
     * Main initialization function
     */
    async function init() {

        // Load cart and create initial draft order for tax calculation
        const currentCart = await cartService.getCart();
        window.currentCart = currentCart;
        let convertedDraftOrder = formToShopify.toDraftOrder({ cartData: currentCart, type: 'create' });

        let createdDraftOrderResponse = await appShopifyService.createDraftOrder({ draftOrderInput: convertedDraftOrder });
        if (createdDraftOrderResponse.success) {
            window.currentDraftOrder = createdDraftOrderResponse.data.draftOrder;
        }

        await updateOrderSummaryFromCart();

        // Listen for updateOrderSummary event
        window.addEventListener('updateOrderSummary', updateOrderSummaryFromCart);

        // Get DOM elements
        const deliveryForm = document.querySelector('#deliveryForm');
        const deliveryRadios = document.querySelectorAll('input[name="delivery_method"]');

        if (!deliveryForm) {
            console.error('❌ Delivery form not found!');
            return;
        }

        // Setup all event handlers from handle-event.js
        await setupCheckoutPageHandlers(
            deliveryForm,
            deliveryRadios,
            updateOrderSummaryFromCart,
            renderShippingOptions
        );
    }

    // Check if DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}