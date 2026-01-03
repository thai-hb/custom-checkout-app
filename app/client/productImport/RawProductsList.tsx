/**
 * Danh sách raw products từ Dropstore (Step 1)
 */
import type { DropstoreProduct } from '~/client/models/product'

interface RawProductsListProps {
  products: DropstoreProduct[]
  onConvert: () => void
  isLoading: boolean
}

export function RawProductsList({
  products,
  onConvert,
  isLoading,
}: RawProductsListProps) {
  return (
    <>
      <h2 className="mb-4">
        ✅ Fetched {products.length} products from Dropstore
      </h2>
      <div className="mb-4">
        <s-text tone="info">
          Review the raw data below, then click Convert to transform it to
          Shopify format.
        </s-text>
      </div>

      {/* Nút Convert tất cả */}
      <div className="mb-5">
        <s-button
          onClick={onConvert}
          variant="primary"
          {...(isLoading ? { loading: true } : {})}
        >
          🔄 Convert All to Shopify Format
        </s-button>
      </div>

      {/* Hiển thị raw products */}
      <div className="mt-5 max-h-[400px] overflow-auto">
        {products.map((product, index: number) => (
          <div key={product.id || index} className="mb-4">
            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
            >
              <s-stack direction="block" gap="base">
                <div>
                  <h3 className="mb-2">{product.title}</h3>
                  <s-text tone="info">
                    ID: {product.id} | Type: {product.productType}
                  </s-text>
                </div>
                <div className="text-xs max-h-[150px] overflow-auto">
                  <pre className="m-0 bg-gray-100 p-2 rounded">
                    <code>{JSON.stringify(product, null, 2)}</code>
                  </pre>
                </div>
              </s-stack>
            </s-box>
          </div>
        ))}
      </div>
    </>
  )
}
