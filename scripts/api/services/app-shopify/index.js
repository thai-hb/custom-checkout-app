import { completeDraftOrder, createDraftOrder, updateDraftOrder } from "./draftOrders.service.js";
import { createOrder } from "./orders.service.js";
import { getDiscountCodes } from "./discounts.service.js";
import { createCustomer } from "./customers.service.js";

export const appShopifyService = {
    createDraftOrder,
    updateDraftOrder,
    completeDraftOrder,
    createOrder,
    getDiscountCodes,
    createCustomer,
}