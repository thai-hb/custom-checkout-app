// admin api draftOrderComplete mutation
import { apiVersion } from '~/shopify.server'
import { DraftOrderInput } from '~/types/admin.types'

export async function draftOrderCompleteMutation({
  admin,
  id,
}: {
  admin: { shop: string; accessToken: string }
  id: string
}) {
  try {
    const DRAFT_ORDER_MUTATION = `
        mutation draftOrderComplete($id: ID!) {
          draftOrderComplete(id: $id) {
            draftOrder {
              id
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
                  totalShippingPriceSet {
                    shopMoney {
                      amount
                      currencyCode
                    }
                  }
                  totalTaxSet {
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
          query: DRAFT_ORDER_MUTATION,
          variables: {
            id: id,
          },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error('❌ Shopify GraphQL error:', result.errors)
      throw new Error('Shopify GraphQL request failed')
    }

    const draftOrderComplete = result.data?.draftOrderComplete

    if (!draftOrderComplete) {
      throw new Error('draftOrderComplete payload is missing')
    }

    if (draftOrderComplete.userErrors?.length) {
      const message = draftOrderComplete.userErrors
        .map((error: { message: string }) => error.message)
        .join(', ')
      throw new Error(
        message || 'Shopify draftOrderComplete returned user errors'
      )
    }

    return draftOrderComplete.draftOrder;
  } catch (error) {
    console.error('❌ Error updating Shopify order:', error)
    throw error
  }
}
