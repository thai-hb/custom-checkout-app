import { asyncHandler } from '../middlewares/errors'
import { BadRequestError } from '../middlewares/errors'
import { successResponse } from '../helpers/response.helper'
import { discountController } from '../controllers/discount.controller'

/**
 * @route('/discount-codes/get-discount-codes')
 * Get list of discount codes with query filter
 */
const getDiscountCodes = asyncHandler(async (request: Request) => {
  console.log('🚀 getDiscountCodes route called')
  
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop')
  const body = await request.json()

  if (!shop) {
    throw new BadRequestError('Shop parameter is required')
  }

  const discountCodes = await discountController.getDiscountCodes(body, shop)
  
  return successResponse(
    { discountCodes },
    'Discount codes retrieved successfully'
  )
})

export const discountRoute = {
  getDiscountCodes,
}
