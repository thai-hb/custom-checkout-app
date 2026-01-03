import { PAGE_TYPE, POSITION_PAYPAL_BTN } from "scripts/utils/constant.js";
import { helper } from "scripts/utils/helper.js";
import renderCheckoutPage from "./checkout-page.ui.js";

import { createPaypalCallbackProductForms } from "scripts/handlers/product-form.handler.js";
import { createPaypalCallbackCheckoutForms } from "scripts/handlers/checkout-page/button-paypal.handler.js";


export function renderButton() {
    let styleButton = {
        layout: 'vertical',
        color: 'gold',
        shape: 'rect',
        label: 'pay',
    }
    try {
        //#region render in cart drawer 
        let cartDrawer = document.querySelector('cart-drawer');
        if (cartDrawer) {
            // Ẩn button checkout mặc định trong cart drawer
            let cartDrawerCheckoutBtn = document.querySelector('#CartDrawer-Checkout');
            if (cartDrawerCheckoutBtn) {
                cartDrawerCheckoutBtn.style.display = 'none';
            }

            let footer = cartDrawer.querySelector('.drawer__footer');
            let paymentEle = document.createElement('button');
            paymentEle.id = 'paypal-button-container_cart-drawer';
            paymentEle.className = 'paypal-button-container cart__checkout-button button';
            paymentEle.textContent = 'Buy with Paypal';
            paymentEle.dataset.source = POSITION_PAYPAL_BTN.CART_DRAWER;
            footer.insertAdjacentElement('beforeend', paymentEle);
            paymentEle.addEventListener('click', () => {
                window.location.href = `${window.location.origin}/pages/checkout`;
            });
        }
        //#endregion
    } catch (error) {
        console.error('Error rendering button paypal', error);
    }
    let page = helper.getPage();
    if (page === PAGE_TYPE.CART) {
        //#region render in cart page
        let checkoutButton = document.querySelector('#checkout');
        if (checkoutButton) {
            // Ẩn button checkout mặc định
            checkoutButton.style.display = 'none';
            
            // Tạo và thêm button PayPal vào vị trí của checkout button
            let paymentEle = document.createElement('button');
            paymentEle.id = 'paypal-button-container_cart-drawer';
            paymentEle.className = 'paypal-button-container cart__checkout-button button';
            paymentEle.textContent = 'Buy with Paypal';
            paymentEle.dataset.source = POSITION_PAYPAL_BTN.CART_DRAWER;
            // Chèn button PayPal vào vị trí sau checkout button (để thay thế)
            checkoutButton.insertAdjacentElement('afterend', paymentEle);
            paymentEle.addEventListener('click', () => {
                window.location.href = `${window.location.origin}/pages/checkout`;
            });
        }
        //#endregion
    } else if (page === PAGE_TYPE.PRODUCT) {
        //#region render main product 
        let productForm = document.querySelector('product-form');
        if (productForm) {
            let paymentEle = document.createElement('div');
            paymentEle.id = 'paypal-button-container_product-form';
            paymentEle.className = 'paypal-button-container';
            paymentEle.dataset.source = POSITION_PAYPAL_BTN.PRODUCT_FORM;
            productForm.insertAdjacentElement('beforeend', paymentEle);

            setTimeout(() => {
                // Tạo button với callbacks riêng cho product-form
                let productCallbacks = createPaypalCallbackProductForms(POSITION_PAYPAL_BTN.PRODUCT_FORM);
                window.paypal.Buttons({
                    style: styleButton,
                    ...productCallbacks
                }).render('#paypal-button-container_product-form');
            }, 0);
        }
        //#endregion
    } else if (page === PAGE_TYPE.CHECKOUT) {
        renderCheckoutPage();
        //#region render in checkout page
        let submitContainer = document.querySelector('#paypal-button-container__checkout');
        if (submitContainer) {
            let cartCallbacks = createPaypalCallbackCheckoutForms(POSITION_PAYPAL_BTN.CART_DRAWER);
            window.paypal.Buttons({
                style: styleButton,
                ...cartCallbacks
            }).render('#paypal-button-container__checkout');
        }
    }
}