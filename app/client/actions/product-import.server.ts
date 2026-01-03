/**
 * Server actions cho import products từ Dropstore sang Shopify
 */
import type { ActionFunctionArgs } from 'react-router'
import { authenticate } from '~/shopify.server'
import { fetchProducts } from '~/lib/dropstore.server'
import { convertDropstoreToShopify } from '~/lib/dropstore-to-shopify.server'
import type { DropstoreProduct, ConvertedProduct } from '~/client/models/product'
import { ProductCreateInput } from 'app/types/admin.types'
import { createProductMutation } from '../helpers/query-graphql/createProduct.mutation'

/**
 * Action: Fetch products từ Dropstore (chưa convert)
 */
export async function fetchDropstoreAction(request: Request) {
  await authenticate.admin(request)

  try {
    const dropstoreResponse = await fetchProducts({
      limit: 10,
      page: 1,
      collection: 'all-products',
    })

    // Response có thể có nhiều cấu trúc: { data: [...] } hoặc [...] trực tiếp
    const products = Array.isArray(dropstoreResponse)
      ? dropstoreResponse
      : dropstoreResponse.data || dropstoreResponse.products || []

    console.log('Fetched products:', products.length, products)
    console.log('Fetched dropstoreResponse:', dropstoreResponse)

    return {
      rawDropstoreProducts: products,
      step: 'fetched',
    }
  } catch (error) {
    console.error('Fetch error:', error)
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error'
    return {
      error: `Failed to fetch products: ${errorMessage}`,
      step: 'error',
    }
  }
}

/**
 * Action: Convert products sang Shopify format
 */
export async function convertToShopifyAction(formData: FormData) {
  const rawProductsData = formData.get('rawProducts')

  if (!rawProductsData) {
    return { error: 'No raw products data provided' }
  }

  const rawProducts = JSON.parse(
    rawProductsData as string
  ) as DropstoreProduct[]
  const baseImageUrl =
    process.env.BACKEND_URL || 'https://dropstoretest.dropnoxe.com'

  const convertedProducts: ConvertedProduct[] = rawProducts.map((product) => ({
    dropstoreId: product.id,
    dropstoreData: product,
    shopifyData: convertDropstoreToShopify(product, baseImageUrl),
  }))

  return {
    convertedProducts,
    step: 'converted',
  }
}

/**
 * Action: Tạo product trên Shopify từ converted data
 */
export async function createProductAction(
  request: Request,
  formData: FormData
) {
  const { admin } = await authenticate.admin(request)

  const shopifyProductData = formData.get('shopifyProductData')

  if (!shopifyProductData) {
    return { error: 'No product data provided' }
  }

  const productInput = JSON.parse(shopifyProductData as string)

  // Validate và set default values cho ProductCreateInput
  const validatedProductInput: ProductCreateInput = {
    // Title: required field
    title: productInput.title || 'Untitled Product',

    // Description with HTML tags
    descriptionHtml: productInput.descriptionHtml || undefined,

    // Handle: unique string for URLs
    handle: productInput.handle || undefined,

    // Product type
    productType: productInput.productType || undefined,

    // Vendor name
    vendor: productInput.vendor || undefined,

    // Status: ACTIVE, ARCHIVED, or DRAFT (default: DRAFT)
    status:
      productInput.status &&
      ['ACTIVE', 'ARCHIVED', 'DRAFT'].includes(productInput.status)
        ? productInput.status
        : 'DRAFT',

    // Tags: searchable keywords
    tags: Array.isArray(productInput.tags) ? productInput.tags : undefined,
  }

  // Combined listing role: PARENT or CHILD
  if (
    productInput.combinedListingRole &&
    ['PARENT', 'CHILD'].includes(productInput.combinedListingRole)
  ) {
    validatedProductInput.combinedListingRole = productInput.combinedListingRole
  }

  // Metafields: custom fields for additional information
  if (
    Array.isArray(productInput.metafields) &&
    productInput.metafields.length > 0
  ) {
    validatedProductInput.metafields = productInput.metafields
      .filter((mf: any) => mf.key && mf.value)
      .map((mf: any) => ({
        namespace: mf.namespace || 'custom',
        key: mf.key,
        value: mf.value,
        type: mf.type || 'single_line_text_field',
      }))
  }

  // Product options: maximum 3 options with unlimited values
  if (
    Array.isArray(productInput.productOptions) &&
    productInput.productOptions.length > 0
  ) {
    validatedProductInput.productOptions = productInput.productOptions
      .slice(0, 3) // Maximum 3 options
      .filter((opt: any) => opt.name)
      .map((opt: any, index: number) => ({
        name: opt.name,
        position: opt.position || index + 1,
        values: Array.isArray(opt.values)
          ? opt.values.map((v: any) => ({
              name: typeof v === 'string' ? v : v.name || '',
            }))
          : [],
      }))
  }
  return createProductMutation({ admin, product: validatedProductInput })
}

export async function handleProductImportAction(
  { request }: ActionFunctionArgs,
  formData: FormData
) {
  const actionType = formData.get('actionType')

  switch (actionType) {
    case 'fetchDropstore':
      return fetchDropstoreAction(request)

    case 'convertToShopify':
      return convertToShopifyAction(formData)

    case 'createFromConverted':
      return createProductAction(request, formData)

    default:
      return { error: 'Unknown action type' }
  }
}
