import { asyncHandler, BadRequestError } from '../middlewares/errors'
import { successResponse } from '../helpers/response.helper'
import { customerController } from '~/server/controllers/customer.controller'

/**
 * @route('/customers/create')
 * Create a new customer in Shopify
 */
const handleCreateCustomer = asyncHandler(async (request: Request) => {
  console.log('🚀 handleCreateCustomer route called')
  
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')
  const body = await request.json()

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  const customer = await customerController.createCustomerShopify(body, shop)
  
  return successResponse(
    { customer },
    'Customer created successfully',
    201
  )
})

export const customerRoute = {
  createCustomer: handleCreateCustomer,
}

