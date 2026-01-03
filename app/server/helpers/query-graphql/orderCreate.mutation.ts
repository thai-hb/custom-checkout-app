// admin api orderCreate mutation

import { apiVersion } from '~/shopify.server'
import {
  OrderCreateOrderInput,
  OrderCreateOptionsInput,
} from '~/types/admin.types'

export async function orderCreateMutation({
  admin,
  orderInput,
}: {
  admin: { shop: string; accessToken: string }
  orderInput: OrderCreateOrderInput
}) {
  let options: OrderCreateOptionsInput = {
    sendFulfillmentReceipt: true,
    sendReceipt: true,
  }
  try {
    const CREATE_ORDER_MUTATION = `
            mutation orderCreate(
              $order: OrderCreateOrderInput!
              $options: OrderCreateOptionsInput
            ) {
              orderCreate(order: $order, options: $options) {
                userErrors {
                  field
                  message
                }
                order {
                  id
                  lineItems(first: 5) {
                    nodes {
                      id
                      title
                      image {
                        altText
                        url(transform: { maxWidth: 100, maxHeight: 100 })
                        thumbhash
                      }
                      quantity
                      variant {
                        id
                        displayName
                      }
                      variantTitle
                      originalTotalSet {
                        shopMoney {
                          amount
                          currencyCode
                        }
                      }
                    }
                  }
                  subtotalPriceSet {
                    shopMoney {
                      amount
                      currencyCode
                    }
                  }
                  currentShippingPriceSet {
                    shopMoney {
                      amount
                      currencyCode
                    }
                  }
                  totalPriceSet {
                    shopMoney {
                      amount
                      currencyCode
                    }
                  }
                  totalDiscountsSet {
                    shopMoney {
                      amount
                      currencyCode
                    }
                  }
                  customer {
                    displayName
                    defaultEmailAddress {
                      emailAddress
                    }
                    addresses(first: 2) {
                      address1
                      address2
                      city
                      company
                      coordinatesValidated
                      country
                      name
                      phone
                      province
                      timeZone
                    }
                  }
                  shippingAddress {
                    address1
                    address2
                    city
                    company
                    coordinatesValidated
                    country
                    name
                    phone
                    province
                    timeZone  
                  }
                    billingAddress {
                      address1
                      address2
                      city
                      company
                      coordinatesValidated
                      country
                      name
                    }
                }
              }
            }
          `;
    const response = await fetch(
      `https://${admin.shop}/admin/api/${apiVersion}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': admin.accessToken,
        },
        body: JSON.stringify({
          query: CREATE_ORDER_MUTATION,
          variables: {
            order: orderInput,
            options: options,
          },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error('❌ Shopify GraphQL error:', result.errors)
      throw new Error('Shopify GraphQL request failed')
    }

    const orderCreate = result.data?.orderCreate

    if (!orderCreate) {
      throw new Error('orderCreate payload is missing')
    }

    if (orderCreate.userErrors?.length) {
      const message = orderCreate.userErrors
        .map((error: { message: string }) => error.message)
        .join(', ')
      throw new Error(message || 'Shopify orderCreate returned user errors')
    }

    return orderCreate;
  } catch (error) {
    console.error('❌ Error creating Shopify order:', error)
    throw error
  }
}
