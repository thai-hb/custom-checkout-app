import { getOfflineAccessToken } from '../middlewares/auth/shopify.auth'
import { getDiscountCodesMutation } from '../helpers/query-graphql/getDiscountCodes.mutation'
import {
  BadRequestError,
  ShopifyAPIError,
  NotFoundError,
} from '../middlewares/errors'

async function getDiscountCodes(body: any, shop: string) {
  console.log('🚀 getDiscountCodes controller called with:', { body, shop })

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  const { limit = 100, query = 'method:code' } = body

  if (!query) {
    throw new BadRequestError('Query parameter is required')
  }

  try {
    const accessToken = await getOfflineAccessToken(shop)

    const discountNodes: any = await getDiscountCodesMutation({
      admin: { shop, accessToken },
      input: {
        limit: limit,
        query: query,
      },
    })

    console.log('📦 Discount nodes retrieved:', discountNodes.edges.length)

    if (!discountNodes.edges || discountNodes.edges.length === 0) {
      throw new NotFoundError('No discount codes found matching the query', {
        query,
      })
    }

    const discountCodes = discountNodes.edges.map(
      (edge: any) => edge.node.discount
    )

    return discountCodes
  } catch (error) {
    console.error('❌ Error getting discount codes:', error)

    // Re-throw known errors
    if (
      error instanceof BadRequestError ||
      error instanceof NotFoundError
    ) {
      throw error
    }

    // Wrap unknown errors as ShopifyAPIError
    throw new ShopifyAPIError('Failed to fetch discount codes from Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

export const discountController = {
  getDiscountCodes,
}
