/**
 * Modal chính cho import products - 3 bước
 */
import { useFetcher } from 'react-router'
import { useAppBridge } from '@shopify/app-bridge-react'
import type { action } from '~/routes/app._index'
import type { ConvertedProduct } from '~/client/models/product'
import { ProgressIndicator } from './ProgressIndicator'
import { RawProductsList } from './RawProductsList'
import { ConvertedProductsList } from './ConvertedProductsList'
import { SuccessScreen } from './SuccessScreen'
import { ProductCreateInput } from 'app/types/admin.types'

interface ImportModalProps {
  isOpen: boolean
  onClose: () => void
  fetcher: ReturnType<typeof useFetcher<typeof action>>
  isLoading: boolean
  onConvert: () => void
  onCreateProduct: (shopifyData: ProductCreateInput) => void
  onViewDetails: (product: ConvertedProduct) => void
}

export function ImportModal({
  isOpen,
  onClose,
  fetcher,
  isLoading,
  onConvert,
  onCreateProduct,
  onViewDetails,
}: ImportModalProps) {
  const shopify = useAppBridge()

  if (!isOpen) return null

  return (
    <s-section heading="Import Products from Dropstore">
      <div className="p-5">
        {/* Progress indicator */}
        <ProgressIndicator
          step={
            fetcher.data && 'step' in fetcher.data
              ? fetcher.data.step
              : undefined
          }
          success={
            fetcher.data && 'success' in fetcher.data
              ? fetcher.data.success
              : undefined
          }
        />

        {/* Loading state */}
        {isLoading && !fetcher.data ? (
          <s-stack direction="block" gap="base">
            <s-text>Loading products...</s-text>
          </s-stack>
        ) : /* Step 1: Hiển thị raw Dropstore data */
        fetcher.data &&
          'step' in fetcher.data &&
          fetcher.data.step === 'fetched' &&
          'rawDropstoreProducts' in fetcher.data &&
          fetcher.data.rawDropstoreProducts &&
          fetcher.data.rawDropstoreProducts.length > 0 ? (
          <RawProductsList
            products={
              'rawDropstoreProducts' in fetcher.data
                ? fetcher.data.rawDropstoreProducts
                : []
            }
            onConvert={onConvert}
            isLoading={isLoading}
          />
        ) : /* Step 1b: Fetched but no products */
        fetcher.data &&
          'step' in fetcher.data &&
          fetcher.data.step === 'fetched' &&
          (!('rawDropstoreProducts' in fetcher.data) ||
            !fetcher.data.rawDropstoreProducts ||
            fetcher.data.rawDropstoreProducts.length === 0) ? (
          <div className="text-center py-10 px-5">
            <div className="text-5xl mb-4">📦</div>
            <h2 className="mb-4">No Products Found</h2>
            <s-text>No products were returned from Dropstore API.</s-text>
          </div>
        ) : /* Step 2: Hiển thị converted data */
        fetcher.data &&
          'step' in fetcher.data &&
          fetcher.data.step === 'converted' &&
          'convertedProducts' in fetcher.data &&
          fetcher.data.convertedProducts &&
          fetcher.data.convertedProducts.length > 0 ? (
          <ConvertedProductsList
            products={
              'convertedProducts' in fetcher.data
                ? fetcher.data.convertedProducts
                : []
            }
            onCreateProduct={onCreateProduct}
            onViewDetails={onViewDetails}
            isLoading={isLoading}
          />
        ) : /* Step 3: Success - Product imported */
        fetcher.data &&
          'success' in fetcher.data &&
          fetcher.data.success &&
          'createdProduct' in fetcher.data &&
          fetcher.data.createdProduct ? (
          <SuccessScreen
            product={fetcher.data.createdProduct}
            onEditProduct={() => {
              if (
                fetcher.data &&
                'createdProduct' in fetcher.data &&
                fetcher.data.createdProduct
              ) {
                shopify.intents.invoke?.('edit:shopify/Product', {
                  value: fetcher.data.createdProduct.id,
                })
              }
            }}
          />
        ) : (
          <div className="p-5">
            <s-text>Waiting for action...</s-text>
            <div className="mt-4 text-xs text-gray-500">
              <pre>
                Debug:{' '}
                {JSON.stringify(
                  {
                    step:
                      fetcher.data && 'step' in fetcher.data
                        ? fetcher.data.step
                        : undefined,
                    hasRawProducts: !!(
                      fetcher.data &&
                      'rawDropstoreProducts' in fetcher.data &&
                      fetcher.data.rawDropstoreProducts
                    ),
                    hasConvertedProducts: !!(
                      fetcher.data &&
                      'convertedProducts' in fetcher.data &&
                      fetcher.data.convertedProducts
                    ),
                    isLoading,
                    hasData: !!fetcher.data,
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        )}

        {/* Error display */}
        {fetcher.data && 'error' in fetcher.data && fetcher.data.error && (
          <div className="mt-4 p-4 bg-red-100 rounded">
            <s-text tone="critical">{fetcher.data.error}</s-text>
            {'userErrors' in fetcher.data && fetcher.data.userErrors && (
              <ul>
                {fetcher.data.userErrors.map(
                  (err: { field?: string[]; message: string }, i: number) => (
                    <li key={i}>
                      {err.field?.join('.')}: {err.message}
                    </li>
                  )
                )}
              </ul>
            )}
          </div>
        )}
      </div>

      <div slot="footer" className="flex justify-end p-4">
        <s-button onClick={onClose}>Close</s-button>
      </div>
    </s-section>
  )
}
