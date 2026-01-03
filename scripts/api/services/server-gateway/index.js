// all funtions handle order paypal in this file
import { captureOrderPaypal, createOrderPaypal, updateOrderPaypal } from "./paypal.service.js";

export const gatewayController = {
    createOrderPaypal,
    updateOrderPaypal,
    captureOrderPaypal,
}