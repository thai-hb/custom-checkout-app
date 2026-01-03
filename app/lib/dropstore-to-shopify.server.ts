/**
 * Converter: Dropstore Product → Shopify Product
 *
 * Map các field từ API Dropstore sang format của Shopify Admin GraphQL API
 */

import { ProductCreateInput } from 'app/types/admin.types'

// Type cho Store Product từ API
interface DropstoreProduct {
  id: string
  title: string
  tags: string[]
  bodyHtml: string
  options: Array<{
    id: string
    name: string
    values: string[]
  }>
  handle: string
  productType: string
  deleted: boolean
  published: boolean
  imageSrcs: string[]
  store: string
  catalog: string
  variantDefault: {
    id: string
    title: string
    option1: string
    option2?: string
    option3?: string
    price: number
    sku: string
    barcode: string
    inventoryQuantity: number
    weight: number
    weightUnit: string
    compareAtPrice: number
    imageSrc: string
    inventoryPolicy: string
  }
  metafieldsGlobalUrl?: string
}

/**
 * Convert Dropstore product sang Shopify ProductCreateInput
 */
export function convertDropstoreToShopify(
  dropstoreProduct: DropstoreProduct,
  baseImageUrl: string = 'https://dropstoretest.dropnoxe.com'
): ProductCreateInput {
  // 1. Map thông tin cơ bản
  const shopifyProduct: ProductCreateInput = {
    // Title: giữ nguyên
    title: dropstoreProduct.title,

    // Description HTML: nếu có
    descriptionHtml: dropstoreProduct.bodyHtml || undefined,

    // Handle (URL slug): nếu có
    handle: dropstoreProduct.handle || undefined,

    // Product Type: map từ productType
    // "nonshoes" → có thể custom thành category khác
    productType:
      dropstoreProduct.productType === 'nonshoes'
        ? 'Accessories'
        : dropstoreProduct.productType,

    // Status: dựa vào published
    // published: true → ACTIVE
    // published: false → DRAFT
    status: dropstoreProduct.published ? 'ACTIVE' : 'DRAFT',

    // Tags: convert array sang array (Shopify cũng dùng array)
    tags: dropstoreProduct.tags.length > 0 ? dropstoreProduct.tags : undefined,

    // Vendor: có thể lấy từ store ID hoặc set mặc định
    vendor: 'Dropstore Import',
  }
  const keyUsed = [
    'title',
    'bodyHtml',
    'handle',
    'productType',
    'published',
    'tags',
    'vendor',
  ]

  // 3. Map options (variant options)
  // Dropstore: options: [{ name: "Pack", values: ["BUY 1", "BUY 2"] }]
  // Shopify: options: ["Pack"] - chỉ cần tên, values sẽ lấy từ variants
  if (dropstoreProduct.options && dropstoreProduct.options.length > 0) {
    shopifyProduct.productOptions = dropstoreProduct.options.map((opt) => {
      const result = {
        name: opt.name,
        values: opt.values?.map((value) => ({ name: value })) || [],
      }
      return result
    })
  }
  const metafieldsInp = []
  for (const key in dropstoreProduct) {
    if (!keyUsed.includes(key)) {
      metafieldsInp.push({
        key: key,
        value: JSON.stringify(dropstoreProduct[key as keyof DropstoreProduct]),
      })
    }
  }

  shopifyProduct.metafields = metafieldsInp
  return shopifyProduct
}

/**
 * Ví dụ sử dụng với data cụ thể
 */
export function exampleConversion() {
  const dropstoreData: DropstoreProduct = {
    id: '684687fb825db08a9b405766',
    title: 'New Air Vent Car Phone Mount Holder',
    tags: [],
    bodyHtml: '',
    options: [
      {
        id: '684687fb825db08a9b405780',
        name: 'Pack',
        values: ['BUY 1', '👍BUY 2 (GET 1 FREE NOW)'],
      },
    ],
    handle: 'car-phoneholder',
    productType: 'nonshoes',
    deleted: false,
    published: true,
    imageSrcs: [
      '/684687b98944a60009ab5638/2025/06/09/product-img-68468a676a07c800bf5c02a5.webp',
      '/684687b98944a60009ab5638/2025/06/09/product-img-68468a676a07c800bf5c02ab.webp',
      '/684687b98944a60009ab5638/2025/06/09/product-img-68468a676a07c800bf5c02b4.webp',
    ],
    store: '684687b98944a60009ab5638',
    catalog: '000000000000000000000000',
    variantDefault: {
      id: '684687fb825db08a9b405773',
      title: 'BUY 1',
      option1: 'BUY 1',
      option2: '',
      option3: '',
      price: 19.98,
      sku: '',
      barcode: '',
      inventoryQuantity: 0,
      weight: 0,
      weightUnit: 'lb',
      compareAtPrice: 33.96,
      imageSrc: '',
      inventoryPolicy: 'continue',
    },
    metafieldsGlobalUrl: 'car-phoneholder',
  }

  const shopifyProduct = convertDropstoreToShopify(dropstoreData)

  console.log('Shopify Product Input:', JSON.stringify(shopifyProduct, null, 2))

  /* Kết quả:
  {
    "title": "New Air Vent Car Phone Mount Holder",
    "descriptionHtml": undefined,
    "handle": "car-phoneholder",
    "productType": "Accessories",
    "status": "ACTIVE",
    "tags": undefined,
    "vendor": "Dropstore Import",
    "images": [
      {
        "src": "https://dropstoretest.dropnoxe.com/684687b98944a60009ab5638/2025/06/09/product-img-68468a676a07c800bf5c02a5.webp",
        "altText": "New Air Vent Car Phone Mount Holder - Image 1"
      },
      {
        "src": "https://dropstoretest.dropnoxe.com/684687b98944a60009ab5638/2025/06/09/product-img-68468a676a07c800bf5c02ab.webp",
        "altText": "New Air Vent Car Phone Mount Holder - Image 2"
      },
      {
        "src": "https://dropstoretest.dropnoxe.com/684687b98944a60009ab5638/2025/06/09/product-img-68468a676a07c800bf5c02b4.webp",
        "altText": "New Air Vent Car Phone Mount Holder - Image 3"
      }
    ],
    "options": ["Pack"],
    "variants": [
      {
        "price": "19.98",
        "compareAtPrice": "33.96",
        "sku": undefined,
        "barcode": undefined,
        "inventoryQuantity": 0,
        "weight": undefined,
        "weightUnit": "POUNDS",
        "inventoryPolicy": "CONTINUE",
        "option1": "BUY 1",
        "option2": undefined,
        "option3": undefined
      }
    ]
  }
  */
}
