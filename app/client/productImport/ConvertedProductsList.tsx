/**
 * Danh sách converted products (Step 2)
 */
import { ProductCreateInput } from 'app/types/admin.types'
import type { ConvertedProduct } from '~/client/models/product'

interface ConvertedProductsListProps {
  products: ConvertedProduct[]
  onCreateProduct: (shopifyData: ProductCreateInput) => void
  onViewDetails: (product: ConvertedProduct) => void
  isLoading: boolean
}

export function ConvertedProductsList({
  products,
  onCreateProduct,
  onViewDetails,
  isLoading,
}: ConvertedProductsListProps) {
  return (
    <>
      <h2 className="mt-4">
        ✅ Converted {products.length} products to Shopify format
      </h2>
      <div className="mb-4">
        <s-text tone="success">
          Products are ready to import! Review and select products to create in
          Shopify.
        </s-text>
      </div>

      <div className="mt-5">
        {products.map((item, index: number) => (
          <div key={item.dropstoreId || index} className="mb-4">
            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
            >
              <s-stack direction="block" gap="base">
                {/* Product Info */}
                <div>
                  <h3 className="mb-2">{item.shopifyData.title}</h3>
                  <s-text tone="info">
                    Handle: {item.shopifyData.handle || 'N/A'} | Type:{' '}
                    {item.shopifyData.productType || 'N/A'}
                  </s-text>
                </div>

                {/* Price Info */}

                {/* Shopify Converted Data */}
                <div>
                  <s-text>Shopify Format:</s-text>
                  <div className="mt-2 text-xs max-h-[150px] overflow-auto">
                    <pre className="m-0 bg-green-light p-2 rounded">
                      <code>{JSON.stringify(item.shopifyData, null, 2)}</code>
                    </pre>
                  </div>
                </div>

                {/* Actions */}
                <s-stack direction="inline" gap="base">
                  <s-button
                    onClick={() => onViewDetails(item)}
                    variant="secondary"
                  >
                    Compare Details
                  </s-button>
                  <s-button
                    onClick={() => onCreateProduct(item.shopifyData)}
                    variant="primary"
                    {...(isLoading ? { loading: true } : {})}
                  >
                    ✅ Import to Shopify
                  </s-button>
                </s-stack>
              </s-stack>
            </s-box>
          </div>
        ))}
      </div>
    </>
  )
}
