// admin api customerCreate mutation

import { apiVersion } from '~/shopify.server'
import {
    CustomerInput ,
} from '~/types/admin.types'

export async function customerCreateMutation({
  admin,
  customerInput,
}: {
  admin: { shop: string; accessToken: string }
  customerInput: any
}) {
  try {
    const CREATE_CUSTOMER_MUTATION = `
        mutation customerCreate($input: CustomerInput!) {
            customerCreate(input: $input) {
                customer {
                    id
                    firstName
                    lastName
                    email
                    phone
                }
                userErrors {
                    field
                    message
                }
            }
        }        
        `
    const response = await fetch(
      `https://${admin.shop}/admin/api/${apiVersion}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': admin.accessToken,
        },
        body: JSON.stringify({
          query: CREATE_CUSTOMER_MUTATION,
          variables: {
            input: customerInput,
          },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error('❌ Shopify GraphQL error:', result.errors)
      throw new Error('Shopify GraphQL request failed')
    }

    const customerCreate = result.data?.customerCreate

    if (!customerCreate) {
      throw new Error('customerCreate payload is missing')
    }

    if (customerCreate.userErrors?.length) {
      const message = customerCreate.userErrors
        .map((error: { message: string }) => error.message)
        .join(', ')
      throw new Error(message || 'Shopify customerCreate returned user errors')
    }

    return customerCreate.customer;
  } catch (error) {
    console.error('❌ Error creating Shopify customer:', error)
    throw error
  }
}
