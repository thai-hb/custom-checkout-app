import { POSITION_PAYPAL_BTN } from "scripts/utils/constant.js";
import { cartService } from "scripts/api/services/ajax.service.js";

/**
 * Lấy thông tin variant và quantity từ product form
 * @returns {Object} { variantId, quantity }
 */
function getProductFormData() {
  const variantIdElement = document.querySelector('.product .product-form [name="id"]');
  const quantityElement = document.querySelector(
    '.product [name="quantity"]:checked, .product .product-form__quantity [name="quantity"]'
  );

  return {
    variantId: variantIdElement?.value ?? '',
    quantity: quantityElement?.value ?? '1',
  };
}

/**
 * Add item vào cart rồi remove ngay để lấy thông tin đầy đủ
 * @returns {Promise<Array>} Array chứa item data
 */
async function getItemByAddAndRemove() {
  const { variantId, quantity } = getProductFormData();

  if (!variantId) {
    console.warn('⚠️ Không tìm thấy variant ID');
    return [];
  }

  try {
    // Step 1: Remove cart
    await cartService.clearCart();
    console.log('✅ Remove cart success');

    // Step 2: Add to cart
    const addResponse = await cartService.addToCart(variantId, quantity);
    console.log('✅ Add to cart success:', addResponse);

    if (!addResponse.items || addResponse.items.length === 0) {
      console.warn('⚠️ No items returned from add to cart');
      return [];
    }
    let newCart = await cartService.getCart();
    return newCart;

  } catch (error) {
    console.error('❌ Error in getItemByAddAndRemove:', error);
    throw error;
  }
}

/**
 * Main function - Lấy data cart dựa trên vị trí button PayPal
 * @param {string} sourceBtn - Vị trí button (PRODUCT_FORM | CART_DRAWER)
 * @returns {Promise<Object>} Converted cart payload
 */
export async function getItemCartDataShopify(sourceBtn) {
  try {
    // Luôn lấy cart data trước
    const dataAllCart = await cartService.getCart();
    console.log('📦 Current cart data:', dataAllCart);

    let itemCarts = [];

    switch (sourceBtn) {
      case POSITION_PAYPAL_BTN.PRODUCT_FORM:
        console.log('🛍️ Getting item from Product Form');
        let newCart = await getItemByAddAndRemove();
        return {
          currentCart: newCart,
          originalCart: dataAllCart,
        }

      case POSITION_PAYPAL_BTN.CART_DRAWER:
        console.log('🛒 Getting items from Cart Drawer');
        return {
          currentCart: dataAllCart,
          originalCart: dataAllCart,
        }

      default:
        console.warn(`⚠️ Unknown source button: ${sourceBtn}`);
        return {
          currentCart: dataAllCart,
          originalCart: dataAllCart,
        }
    }

  } catch (error) {
    console.error('❌ Error in getItemCartDataShopify:', error);
    throw error;
  }
}