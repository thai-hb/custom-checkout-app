import { cartService } from "scripts/api/services/ajax.service.js";
import { convertShippingData } from "scripts/utils/parser-data/shipping.parser.js";
import { appShopifyService } from "scripts/api/services/app-shopify/index.js";
import { formToShopify } from "scripts/utils/parser-data/shopify.parser.js";
import { helper } from "scripts/utils/helper.js";

/**
 * MAIN EVENT HANDLER - Setup all checkout page event listeners and logic
 * This function consolidates all event handling logic in one place
 */
export async function setupCheckoutPageHandlers(
    deliveryForm,
    deliveryRadios,
    updateOrderSummaryFromCart,
    renderShippingOptions
) {
    // ========== DELIVERY METHOD TOGGLE ==========
    deliveryRadios.forEach((radio) => {
        radio.addEventListener('change', function () {
            if (this.value === 'ship') {
                deliveryForm.style.display = 'block';
                deliveryForm.classList.remove('hidden');
            } else {
                deliveryForm.style.display = 'none';
                resetShippingMethod();
            }
        });
    });

    // ========== AUTO-SAVE DELIVERY INFO TO LOCALSTORAGE ==========
    const saveCheckbox = deliveryForm.querySelector('input[name="save_info"]');
    if (saveCheckbox) {
        saveCheckbox.addEventListener('change', function () {
            if (this.checked) {
                const formData = {
                    firstName: deliveryForm.querySelector('input[name="firstName"]')?.value || '',
                    lastName: deliveryForm.querySelector('input[name="lastName"]')?.value || '',
                    address: deliveryForm.querySelector('input[name="address"]')?.value || '',
                    apartment: deliveryForm.querySelector('input[name="apartment"]')?.value || '',
                    ward: deliveryForm.querySelector('input[name="ward"]')?.value || '',
                    city: deliveryForm.querySelector('input[name="city"]')?.value || '',
                    postal_code: deliveryForm.querySelector('input[name="postal_code"]')?.value || '',
                };
                localStorage.setItem('deliveryInfo', JSON.stringify(formData));
            } else {
                localStorage.removeItem('deliveryInfo');
            }
        });
    }

    // ========== LOAD SAVED DELIVERY INFO ==========
    const savedData = localStorage.getItem('deliveryInfo');
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            Object.keys(data).forEach((key) => {
                const input = deliveryForm.querySelector(`input[name="${key}"]`);
                if (input && data[key]) input.value = data[key];
            });
            if (saveCheckbox) saveCheckbox.checked = true;
        } catch (e) {
            console.error('❌ Error loading saved delivery info:', e);
        }
    }

    // ========== VALIDATION: REQUIRED FIELDS ==========
    const requiredFields = deliveryForm.querySelectorAll('[required]');
    requiredFields.forEach((field) => {
        field.addEventListener('focus', function () {
            this.classList.remove('border-red-500', 'focus:border-red-500');
            this.classList.add('border-gray-300', 'focus:border-blue-500');
        });

        field.addEventListener('blur', function () {
            if (this.value.trim() === '') {
                this.classList.remove('border-gray-300', 'focus:border-blue-500');
                this.classList.add('border-red-500', 'focus:border-red-500');
            } else {
                this.classList.remove('border-red-500', 'focus:border-red-500');
                this.classList.add('border-gray-300', 'focus:border-blue-500');
            }
        });
    });

    // ========== VALIDATION: EMAIL FIELD ==========
    const emailInput = document.querySelector('input[type="email"][name="email"]');
    if (emailInput) {
        emailInput.addEventListener('focus', function () {
            this.classList.remove('border-red-500', 'focus:border-red-500');
            this.classList.add('focus:border-blue-500');
        });

        emailInput.addEventListener('blur', async function () {
            const emailValue = this.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (emailValue === '' || !emailRegex.test(emailValue)) {
                this.classList.remove('focus:border-blue-500');
                this.classList.add('border-red-500', 'focus:border-red-500');
            } else {
                this.classList.remove('border-red-500', 'focus:border-red-500');
                this.classList.add('focus:border-blue-500');
                if (window.currentDraftOrder) {
                    try {
                        let dataUpdated = await updateDraftOrderAndUpdateOrderSummary({
                            email: emailValue
                        });
                        console.log("dataUpdated: ", dataUpdated);
                    } catch (error) {
                        console.error('❌ Error updating draft order:', error);
                    }
                }
            }
        });
    }

    // ========== FORM COMPLETION TRACKING ==========
    function checkAndLogFormData() {
        const allFilled = Array.from(requiredFields).every((field) => field.value.trim());

        if (allFilled) {
            const deliveryInfo = window.getDeliveryInfo();

            localStorage.setItem('completedDeliveryForm', JSON.stringify(deliveryInfo));
        }
    }

    // ========== AUTO FETCH SHIPPING RATES WITH DEBOUNCE ==========
    const debouncedFetchShippingRates = helper.debounce(async function () {
        const deliveryInfo = window.getDeliveryInfo();

        // Check if all required fields are filled
        if (!deliveryInfo || !deliveryInfo.provinceCode || !deliveryInfo.lastName ||
            !deliveryInfo.address1 || !deliveryInfo.city || !deliveryInfo.zip) {
            return; // Don't fetch if form is incomplete
        }

        try {
            const shippingPayload = convertShippingData.getParamsFromCheckoutPage(deliveryInfo);
            const shippingRates = await cartService.getAllShippingRates(shippingPayload);

            if (shippingRates.length === 0) {
                clearShippingOptions();
                return;
            }

            renderShippingOptions(shippingRates, handleShippingOptionChange);

            // Auto-select first shipping rate
            if (window.currentDraftOrder && shippingRates[0]) {
                await updateDraftOrderAndUpdateOrderSummary({
                    shippingInfor: {
                        shippingPayload: deliveryInfo,
                        shippingRate: shippingRates[0]
                    }
                });
            }
        } catch (error) {
            console.error('❌ Error fetching shipping rates:', error);
        }
    }, 2500); // 2.5 seconds debounce

    // ========== INPUT LISTENERS + RESET SHIPPING ON CHANGE ==========
    deliveryForm.querySelectorAll('input, select').forEach((input) => {
        input.addEventListener('input', function () {
            checkAndLogFormData();

            // Clear shipping options when form changes
            const shippingOptionsWrapper = document.querySelector('#shipping-options-wrapper');
            if (shippingOptionsWrapper && !shippingOptionsWrapper.classList.contains('hidden')) {
                clearShippingOptions();
            }

            // Trigger debounced auto-fetch shipping rates
            debouncedFetchShippingRates();
        });

        input.addEventListener('change', checkAndLogFormData);
    });

    deliveryRadios.forEach((radio) => radio.addEventListener('change', checkAndLogFormData));

    // ========== SETUP SHIPPING OPTIONS CONTAINER (NO BUTTON) ==========
    setupShippingOptionsContainer(deliveryForm);

    // ========== INITIAL CHECK (if form already filled from localStorage) ==========
    setTimeout(() => {
        checkAndLogFormData();
        debouncedFetchShippingRates();
    }, 100);

    // ========== DISCOUNT CODE HANDLER ==========
    const discountForm = document.querySelector('#discount-code-form');
    const discountApplyBtn = document.querySelector('#discount-code-apply-btn');
    const automaticDiscountCheckbox = document.querySelector('#automatic-discount-checkbox');
    if (discountForm && discountApplyBtn) {
        discountForm.addEventListener('submit', function (e) {
            e.preventDefault();
        });

        automaticDiscountCheckbox.addEventListener('change', async function (e) {
            e.preventDefault();
            let automaticDiscount = this.checked;
            const discountCode = discountForm.querySelector('input[name="discount_code"]')?.value || '';
            let dataUpdate = {
                acceptAutomaticDiscounts: automaticDiscount
            }
            if (discountCode.trim() !== '') {
                dataUpdate.discountCodes = [discountCode];
            }
            await updateDraftOrderAndUpdateOrderSummary(dataUpdate);
        });

        discountApplyBtn.addEventListener('click', async function (e) {
            e.preventDefault();

            const discountCode = discountForm.querySelector('input[name="discount_code"]')?.value || '';
            if (!discountCode) {
                alert('⚠️ Please enter a discount code');
                return;
            }

            try {
                const response = await appShopifyService.getDiscountCodes(discountCode);
                if (response.success) {
                    let oldDiscountCodes = window.currentDraftOrder.totalDiscountsSet.shopMoney.amount;
                    let automaticDiscount = document.querySelector('#automatic-discount-checkbox')?.checked || false;
                    await updateDraftOrderAndUpdateOrderSummary({
                        discountCodes: [discountCode],
                        acceptAutomaticDiscounts: automaticDiscount
                    });
                    if (window.currentDraftOrder.totalDiscountsSet.shopMoney.amount != oldDiscountCodes) {
                        alert('✅ Discount code applied successfully!');
                    }
                } else {
                    alert('❌ Discount code not found or invalid');
                }
            } catch (error) {
                console.error('❌ Error applying discount code:', error);
                alert('❌ Error applying discount code. Please try again.');
            }
        });
    }

    // ========== LISTEN FOR CUSTOM EVENTS ==========
    window.addEventListener('getInforDelivery', async function (event) {
        // Event received
    });
}

/**
 * UPDATE DRAFT ORDER AND REFRESH UI
 */
async function updateDraftOrderAndUpdateOrderSummary(dataUpdate) {
    try {
        let convertedDraftOrder = formToShopify.toDraftOrder({ type: 'update', dataUpdate, form: 'checkout-form' });
        let draftOrderResponse = await appShopifyService.updateDraftOrder({
            draftOrderId: window.currentDraftOrder.id,
            draftOrderInput: convertedDraftOrder
        });
        if (draftOrderResponse.success) {
            window.currentDraftOrder = draftOrderResponse.data.draftOrder;
        }

        // Trigger order summary update via custom event
        window.dispatchEvent(new CustomEvent('updateOrderSummary', {
            detail: {
                subtotal: window.currentDraftOrder.subtotalPriceSet.shopMoney.amount,
                discount: window.currentDraftOrder.totalDiscountsSet.shopMoney.amount,
                shipping: window.currentDraftOrder.totalShippingPriceSet.shopMoney.amount,
                tax: window.currentDraftOrder.totalTaxSet.shopMoney.amount,
                total: window.currentDraftOrder.totalPriceSet.shopMoney.amount
            }
        }));
    } catch (error) {
        console.error('❌ Error updating draft order:', error);
        throw error;
    }
}

/**
 * GET DELIVERY INFO AND DISPATCH EVENT
 */
export function getAndDispatchDeliveryInfo() {
    const deliveryForm = document.querySelector('#deliveryForm');

    if (!deliveryForm) {
        console.warn('⚠️ Delivery form not found');
        return null;
    }

    const deliveryInfo = {
        countryCode: deliveryForm.querySelector('select[name="countryCode"]')?.value || '',
        firstName: deliveryForm.querySelector('input[name="firstName"]')?.value || '',
        lastName: deliveryForm.querySelector('input[name="lastName"]')?.value || '',
        address1: deliveryForm.querySelector('input[name="address1"]')?.value || '',
        address2: deliveryForm.querySelector('input[name="address2"]')?.value || '',
        city: deliveryForm.querySelector('input[name="city"]')?.value || '',
        provinceCode: deliveryForm.querySelector('input[name="provinceCode"]')?.value || '',
        zip: deliveryForm.querySelector('input[name="zip"]')?.value || '',
    };

    window.dispatchEvent(new CustomEvent('getInforDelivery', {
        detail: deliveryInfo
    }));

    return deliveryInfo;
}


/**
 * CLEAR SHIPPING OPTIONS UI
 */
function clearShippingOptions() {
    const container = document.querySelector('#shipping-options-container');
    if (container) {
        container.innerHTML = '';
        container.parentElement.classList.add('hidden');
    }
}

/**
 * RESET SHIPPING METHOD (Clear options only)
 */
function resetShippingMethod() {
    clearShippingOptions();
    window.updateOrderSummary({ shipping: 0 });
}

/**
 * HANDLE SHIPPING OPTION CHANGE (When user selects a shipping method)
 */
async function handleShippingOptionChange(event) {
    const selectedRadio = event.target;
    const selectedRate = JSON.parse(selectedRadio.dataset.rate);

    // Update visual styling
    const allLabels = document.querySelectorAll('#shipping-options-container label');
    allLabels.forEach(label => {
        label.classList.remove('border-blue-500', 'bg-blue-50');
        label.classList.add('border-gray-300', 'bg-white');
    });
    selectedRadio.closest('label').classList.remove('border-gray-300', 'bg-white');
    selectedRadio.closest('label').classList.add('border-blue-500', 'bg-blue-50');

    // Get current delivery info
    const deliveryInfo = getAndDispatchDeliveryInfo();
    if (!deliveryInfo) {
        console.error('❌ Cannot get delivery info');
        return;
    }

    // Update draft order with selected shipping
    await updateDraftOrderAndUpdateOrderSummary({
        shippingInfor: {
            shippingPayload: deliveryInfo,
            shippingRate: selectedRate
        }
    });
}

/**
 * SETUP SHIPPING OPTIONS CONTAINER (Without button)
 */
function setupShippingOptionsContainer(deliveryForm) {
    // Create shipping options container only (no button)
    const containerHTML = `
    <div id="shipping-options-wrapper" class="mb-6 hidden">
      <h3 class="mb-4 text-lg font-semibold md:text-xl">Shipping method</h3>
      <div id="shipping-options-container" class="space-y-2"></div>
    </div>
  `;
    deliveryForm.insertAdjacentHTML('afterend', containerHTML);
}


