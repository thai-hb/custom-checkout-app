import { asyncHandler, BadRequestError } from '../middlewares/errors'
import { successResponse } from '../helpers/response.helper'
import { orderController } from '~/server/controllers/order.controller'

/**
 * @route('/orders/create-draft-order')
 * Create a new draft order in Shopify
 */
const handleCreateDraftOrder = asyncHandler(async (request: Request) => {
  console.log('🚀 handleCreateDraftOrder route called')
  
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')
  const body = await request.json()

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  const draftOrder = await orderController.createDraftOrderShopify(body, shop)
  
  return successResponse(
    { draftOrder },
    'Draft order created successfully',
    201
  )
})


/**
 * @route('/orders/update-draft-order')
 * Update an existing draft order
 */
const handleUpdateDraftOrder = asyncHandler(async (request: Request) => {
  console.log('🚀 handleUpdateDraftOrder route called')
  
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')
  const body = await request.json()

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  const draftOrder = await orderController.updateDraftOrderShopify(body, shop)
  
  return successResponse(
    { draftOrder },
    'Draft order updated successfully'
  )
})

/**
 * @route('/orders/create-order')
 * Create a regular order (not draft)
 */
const handleCreateOrder = asyncHandler(async (request: Request) => {
  console.log('🚀 handleCreateOrder route called')
  
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')
  const body = await request.json()

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  const order = await orderController.createOrderShopify(body, shop)
  
  return successResponse(
    { order },
    'Order created successfully',
    201
  )
})

/**
 * @route('/orders/complete-draft-order')
 * Complete a draft order and convert it to a regular order
 */
const handleCompleteDraftOrder = asyncHandler(async (request: Request) => {
  console.log('🚀 handleCompleteDraftOrder route called')
  
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')
  const body = await request.json()

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  const draftOrder = await orderController.completeDraftOrderShopify(body, shop)
  
  return successResponse(
    { draftOrder },
    'Draft order completed successfully'
  )
})

/**
 * @route('/orders/:id')
 * Public: Get order by numeric ID (used by thank-you page)
 */
const handleGetOrderPublic = asyncHandler(async (request: Request) => {
  console.log('🚀 handleGetOrderPublic route called')

  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  // Extract numeric id from path: /orders/{id}
  const pathname = url.pathname || ''
  const segments = pathname.split('/').filter(Boolean)
  const id = segments[segments.length - 1]

  if (!id) {
    throw new BadRequestError('Order ID is required')
  }

  const order = await orderController.getOrderByIdPublic(id, shop)

  return successResponse(
    { order },
    'Order fetched successfully'
  )
})

export const orderRoute = {
  createDraftOrder: handleCreateDraftOrder,
  createOrder: handleCreateOrder,
  updateDraftOrder: handleUpdateDraftOrder,
  completeDraftOrder: handleCompleteDraftOrder,
  getOrderPublic: handleGetOrderPublic,
}

