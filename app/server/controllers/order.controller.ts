import { getOfflineAccessToken } from '../middlewares/auth/shopify.auth'
import {
  CurrencyCode,
  DraftOrderInput,
  OrderCreateOrderInput,
} from '~/types/admin.types'
import { draftOrderCreateMutation } from '../helpers/query-graphql/draftOrderCreate.mutation'
import { orderCreateMutation } from '../helpers/query-graphql/orderCreate.mutation'
import { draftOrderUpdateMutation } from '../helpers/query-graphql/draftOrderUpdate.mutation'
import { draftOrderCompleteMutation } from '../helpers/query-graphql/draftOrderComplete.mutation'
import { orderGetByIdQuery } from '../helpers/query-graphql/orderGetById.query'
import {
  BadRequestError,
  ShopifyAPIError,
  ValidationError,
} from '../middlewares/errors'

async function createDraftOrderShopify(body: any, shop: string) {
  console.log('🚀 createDraftOrderShopify controller called')

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  const draftOrderData: DraftOrderInput = body.orderData

  if (!draftOrderData) {
    throw new BadRequestError('Order data is required')
  }

  try {
    const accessToken = await getOfflineAccessToken(shop)

    const result = await draftOrderCreateMutation({
      admin: { shop, accessToken },
      draftOrderInput: draftOrderData,
    })

    console.log('✅ Draft order created successfully')
    return result
  } catch (error) {
    console.error('❌ Error creating draft order:', error)

    if (error instanceof BadRequestError || error instanceof ValidationError) {
      throw error
    }

    throw new ShopifyAPIError('Failed to create draft order in Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

async function updateDraftOrderShopify(body: any, shop: string) {
  console.log('🚀 updateDraftOrderShopify controller called')

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  const draftOrderData: DraftOrderInput = body.orderData
  const draftOrderId: string = body.draftOrderId

  if (!draftOrderId) {
    throw new BadRequestError('Draft order ID is required')
  }

  if (!draftOrderData) {
    throw new BadRequestError('Draft order data is required')
  }

  try {
    const accessToken = await getOfflineAccessToken(shop)

    const result = await draftOrderUpdateMutation({
      admin: { shop, accessToken },
      draftOrderId: draftOrderId,
      draftOrderInput: draftOrderData,
    })

    console.log('✅ Draft order updated successfully')
    return result
  } catch (error) {
    console.error('❌ Error updating draft order:', error)

    if (error instanceof BadRequestError || error instanceof ValidationError) {
      throw error
    }

    throw new ShopifyAPIError('Failed to update draft order in Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

async function createOrderShopify(body: any, shop: string) {
  console.log('🚀 createOrderShopify controller called')

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  const orderData: OrderCreateOrderInput = body.orderData

  if (!orderData) {
    throw new BadRequestError('Order data is required')
  }

  console.log('📝 Order payload:', JSON.stringify(orderData, null, 2))

  try {
    const accessToken = await getOfflineAccessToken(shop)

    const result = await orderCreateMutation({
      admin: { shop, accessToken },
      orderInput: orderData,
    })

    console.log('✅ Order created successfully')
    return result
  } catch (error) {
    console.error('❌ Error creating order:', error)

    if (error instanceof BadRequestError || error instanceof ValidationError) {
      throw error
    }

    throw new ShopifyAPIError('Failed to create order in Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

async function completeDraftOrderShopify(body: any, shop: string) {
  console.log('🚀 completeDraftOrderShopify controller called')

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  const id: string = body.id

  if (!id) {
    throw new BadRequestError('Draft order ID is required')
  }

  try {
    const accessToken = await getOfflineAccessToken(shop)

    const result = await draftOrderCompleteMutation({
      admin: { shop, accessToken },
      id: id,
    })

    console.log('✅ Draft order completed successfully')
    return result
  } catch (error) {
    console.error('❌ Error completing draft order:', error)

    if (error instanceof BadRequestError || error instanceof ValidationError) {
      throw error
    }

    throw new ShopifyAPIError('Failed to complete draft order in Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

async function getOrderByIdPublic(orderId: string, shop: string) {
  console.log('🚀 getOrderByIdPublic controller called')

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  if (!orderId) {
    throw new BadRequestError('Order ID is required')
  }

  try {
    const accessToken = await getOfflineAccessToken(shop)

    const order = await orderGetByIdQuery({
      admin: { shop, accessToken },
      orderId,
    })

    if (!order) {
      throw new BadRequestError('Order not found')
    }

    console.log('✅ Order fetched successfully')
    return order
  } catch (error) {
    console.error('❌ Error getting order by id:', error)

    if (error instanceof BadRequestError || error instanceof ValidationError) {
      throw error
    }

    throw new ShopifyAPIError('Failed to get order in Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

export const orderController = {
  createOrderShopify,
  createDraftOrderShopify,
  updateDraftOrderShopify,
  completeDraftOrderShopify,
  getOrderByIdPublic,
}

