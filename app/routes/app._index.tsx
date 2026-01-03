import { useEffect, useState } from 'react'
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from 'react-router'
import { useFetcher } from 'react-router'
import { useAppBridge } from '@shopify/app-bridge-react'
import { authenticate } from '~/shopify.server'
import { boundary } from '@shopify/shopify-app-react-router/server'
import { handleProductImportAction } from '~/client/actions/product-import.server'
import { ImportModal } from '~/client/productImport/ImportModal'
import { ProductDetailsModal } from '~/client/productImport/ProductDetailsModal'
import type { ConvertedProduct } from '~/client/models/product'
import { ProductCreateInput } from 'app/types/admin.types'

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request)
  return null
}

export const action = async (args: ActionFunctionArgs) => {
  const { request } = args
  const formData = await request.formData()
  const actionType = formData.get('actionType')

  // Route product import actions
  if (
    ['fetchDropstore', 'convertToShopify', 'createFromConverted'].includes(
      actionType as string
    )
  ) {
    return handleProductImportAction(args, formData)
  }

  return { error: 'Unknown action type' }
}

export default function Index() {
  const fetcher = useFetcher<typeof action>()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] =
    useState<ConvertedProduct | null>(null)

  const shopify = useAppBridge()
  const isLoading =
    ['loading', 'submitting'].includes(fetcher.state) &&
    fetcher.formMethod === 'POST'

  // Toast notifications
  useEffect(() => {
    if (
      fetcher.data &&
      'success' in fetcher.data &&
      fetcher.data.success &&
      'createdProduct' in fetcher.data
    ) {
      shopify.toast.show(
        `Product "${fetcher.data?.createdProduct?.title}" created successfully!`
      )
      setSelectedProduct(null)
    }
  }, [fetcher.data, shopify])

  // Actions

  const fetchDropstoreProducts = () => {
    fetcher.submit({ actionType: 'fetchDropstore' }, { method: 'POST' })
    setIsModalOpen(true)
  }

  const convertProducts = () => {
    if (
      fetcher.data &&
      'rawDropstoreProducts' in fetcher.data &&
      fetcher.data.rawDropstoreProducts
    ) {
      fetcher.submit(
        {
          actionType: 'convertToShopify',
          rawProducts: JSON.stringify(fetcher.data.rawDropstoreProducts),
        },
        { method: 'POST' }
      )
    }
  }

  const createProductFromConverted = (shopifyData: ProductCreateInput) => {
    fetcher.submit(
      {
        actionType: 'createFromConverted',
        shopifyProductData: JSON.stringify(shopifyData),
      },
      { method: 'POST' }
    )
  }

  return (
    <s-page heading="Shopify Product Import">
      <s-section heading="Import Products from Dropstore">
        <s-paragraph>
          Fetch products from your Dropstore API, convert them to Shopify
          format, and import them to your store.
        </s-paragraph>
        <s-stack direction="inline" gap="base">
          <s-button
            onClick={fetchDropstoreProducts}
            {...(isLoading ? { loading: true } : {})}
            variant="primary"
          >
            Fetch & Import Products
          </s-button>
        </s-stack>
      </s-section>

      {/* Import Modal */}
      <ImportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        fetcher={fetcher}
        isLoading={isLoading}
        onConvert={convertProducts}
        onCreateProduct={createProductFromConverted}
        onViewDetails={setSelectedProduct}
      />

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onCreateProduct={createProductFromConverted}
        isLoading={isLoading}
      />

      <s-section slot="aside" heading="How it works">
        <s-paragraph>
          <strong>Step 1:</strong> Fetch products from Dropstore API
        </s-paragraph>
        <s-paragraph>
          <strong>Step 2:</strong> Convert to Shopify format
        </s-paragraph>
        <s-paragraph>
          <strong>Step 3:</strong> Import to your Shopify store
        </s-paragraph>
      </s-section>
    </s-page>
  )
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs)
}
