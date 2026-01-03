/**
 * Success screen sau khi import product (Step 3)
 */

import { Product } from "~/types/admin.types"

interface SuccessScreenProps {
  product: Product
  onEditProduct: () => void
}

export function SuccessScreen({ product, onEditProduct }: SuccessScreenProps) {
  return (
    <div className="text-center py-10 px-5">
      <div className="text-sm mb-4">✅</div>
      <h2 className="text-green-dark mb-4">Product Imported Successfully!</h2>
      <s-text>
        Product &quot;{product.title}&quot; has been created in your Shopify
        store.
      </s-text>

      <div className="mt-6">
        <s-box
          padding="base"
          borderWidth="base"
          borderRadius="base"
          background="subdued"
        >
          <s-stack direction="block" gap="base">
            <div>
              <s-text>Product ID: {product.id}</s-text>
            </div>
            <div>
              <s-text>Handle: {product.handle}</s-text>
            </div>
            <div>
              <s-text>Status: {product.status}</s-text>
            </div>
          </s-stack>
        </s-box>
      </div>

      <div className="mt-6">
        <s-button onClick={onEditProduct} variant="primary">
          Edit Product in Shopify
        </s-button>
      </div>
    </div>
  )
}
