/**
 * Modal xem chi tiết so sánh Dropstore vs Shopify data
 */
import { ProductCreateInput } from 'app/types/admin.types'
import type { ConvertedProduct } from '~/client/models/product'

interface ProductDetailsModalProps {
  product: ConvertedProduct | null
  onClose: () => void
  onCreateProduct: (shopifyData: ProductCreateInput) => void
  isLoading: boolean
}

export function ProductDetailsModal({
  product,
  onClose,
  onCreateProduct,
  isLoading,
}: ProductDetailsModalProps) {
  if (!product) return null

  return (
    <s-section heading={`Product Details: ${product.shopifyData.title}`}>
      <div className="p-5">
        <s-stack direction="block" gap="large">
          <div>
            <s-text>Dropstore Data (Original)</s-text>
            <div className="mt-2">
              <s-box
                padding="base"
                borderWidth="base"
                borderRadius="base"
                background="subdued"
              >
                <pre className="m-0 font-xs overflow-auto max-h-[200px]">
                  <code>{JSON.stringify(product.dropstoreData, null, 2)}</code>
                </pre>
              </s-box>
            </div>
          </div>

          <div>
            <s-text>Shopify Data (Converted)</s-text>
            <div className="mt-2 p-3 bg-green-light rounded">
              <pre className="m-0 font-xs overflow-auto max-h-[200px]">
                <code>{JSON.stringify(product.shopifyData, null, 2)}</code>
              </pre>
            </div>
          </div>

          <s-button
            onClick={() => {
              onCreateProduct(product.shopifyData)
              onClose()
            }}
            variant="primary"
            {...(isLoading ? { loading: true } : {})}
          >
            Create This Product
          </s-button>
        </s-stack>
      </div>

      <div slot="footer" className="flex justify-end p-4">
        <s-button onClick={onClose}>Close</s-button>
      </div>
    </s-section>
  )
}
