import { apiVersion } from '~/shopify.server'

/**
 * Get Shopify order by numeric ID (via Admin GraphQL API)
 * This is used for the public thank-you page rendering via App Proxy.
 */
export async function orderGetByIdQuery({
  admin,
  orderId,
}: {
  admin: { shop: string; accessToken: string }
  orderId: string
}) {
  try {
    // Convert numeric ID to Shopify GID
    const gid = `gid://shopify/Order/${orderId}`

    const GET_ORDER_BY_ID = `
      query getOrderById($id: ID!) {
        order(id: $id) {
          id
          name
          totalPriceSet {
            shopMoney {
              amount
              currencyCode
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
          totalDiscountsSet {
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
          lineItems(first: 50) {
            nodes {
              quantity
              variantTitle
              originalTotalSet {
                shopMoney {
                  amount
                  currencyCode
                }
              }
              image {
                url
                altText
              }
            }
          }
          customer {
            displayName
            defaultEmailAddress {
              emailAddress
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
          query: GET_ORDER_BY_ID,
          variables: { id: gid },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error(
        '❌ Shopify GraphQL error (orderGetByIdQuery):',
        result.errors
      )
      throw new Error('Shopify GraphQL request failed')
    }

    return result.data?.order || null
  } catch (error) {
    console.error('❌ Error getting Shopify order by id:', error)
    throw error
  }
}
