import { getOfflineAccessToken } from '../middlewares/auth/shopify.auth'
import { CustomerInput } from '~/types/admin.types'
import { customerCreateMutation } from '../helpers/query-graphql/customerCreate.mutation'
import { customerGetByEmailQuery } from '../helpers/query-graphql/customerGetByEmail.query'
import {
  BadRequestError,
  ShopifyAPIError,
  ValidationError,
} from '../middlewares/errors'

async function createCustomerShopify(body: any, shop: string) {
  console.log('🚀 createCustomerShopify controller called')

  if (!shop) {
    throw new BadRequestError('Shop domain is required')
  }

  const customerData: CustomerInput = body.customerData

  if (!customerData) {
    throw new BadRequestError('Customer data is required')
  }

  // Validate required fields
  if (!customerData.email) {
    throw new BadRequestError('Email is required')
  }

  try {
    const accessToken = await getOfflineAccessToken(shop)

    // Try to get existing customer first
    const existingCustomer = await customerGetByEmailQuery({
      admin: { shop, accessToken },
      email: customerData.email,
    })

    if (existingCustomer) {
      console.log('✅ Customer already exists, returning customer ID:', existingCustomer.id)
      return existingCustomer // Return customer với ID
    }

    // Customer doesn't exist, create new one
    const newCustomer = await customerCreateMutation({
      admin: { shop, accessToken },
      customerInput: customerData,
    })

    console.log('✅ Customer created successfully, ID:', newCustomer.id)
    return newCustomer // Return customer với ID
  } catch (error) {
    console.error('❌ Error in createCustomerShopify:', error)

    // If error is "email already taken", try to get existing customer
    if (error instanceof Error && error.message.includes('Email has already been taken')) {
      try {
        const accessToken = await getOfflineAccessToken(shop)
        const existingCustomer = await customerGetByEmailQuery({
          admin: { shop, accessToken },
          email: customerData.email,
        })
        
        if (existingCustomer) {
          console.log('✅ Customer exists (race condition), returning customer ID:', existingCustomer.id)
          return existingCustomer
        }
      } catch (getError) {
        console.error('❌ Error getting existing customer:', getError)
      }
    }

    if (error instanceof BadRequestError || error instanceof ValidationError) {
      throw error
    }

    throw new ShopifyAPIError('Failed to get or create customer in Shopify', {
      originalError: error instanceof Error ? error.message : String(error),
    })
  }
}

export const customerController = {
  createCustomerShopify,
}

