import { PAGE_PATHNAME, PAGE_TYPE } from "./constant.js";

function generateUniqueId() {
    return crypto.randomUUID();
}

function getPage() {
    let href = window.location.href;
    if (href.includes(PAGE_PATHNAME.PRODUCT)) {
        return PAGE_TYPE.PRODUCT;
    } else if (href.includes(PAGE_PATHNAME.ALL_PRODUCT)) {
        return PAGE_TYPE.ALL_PRODUCT;
    } else if (href.includes(PAGE_PATHNAME.CART)) {
        return PAGE_TYPE.CART;
    } else if (href.includes(PAGE_PATHNAME.CHECKOUT)) {
        return PAGE_TYPE.CHECKOUT;
    }
}

/**
 * Debounce function - Delay execution until after wait time
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait = 2000) {
    let timeout;
    
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

export const helper = {
    generateUniqueId,
    getPage,
    debounce
}