export function convertCartPayload({ itemCarts, dataAllCart }) {
    return {
      token: dataAllCart.token + String(new Date().getTime()),
      total_discount: parseFloat(dataAllCart.total_discount) / 100,
      currency: dataAllCart.currency,
      items: itemCarts.map(itemCart => ({
        id: itemCart.id,
        quantity: itemCart.quantity,
        title: itemCart.title,
        sku: itemCart.sku,
        // final_line_price: itemCart.final_price * itemCart.quantity,
        original_price: itemCart.original_price,
      }))
    }
  }