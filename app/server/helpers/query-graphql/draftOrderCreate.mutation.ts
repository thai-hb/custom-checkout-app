// admin api draftOrderCreate mutation
import { apiVersion } from "~/shopify.server";
import { DraftOrderInput } from "~/types/admin.types";

export async function draftOrderCreateMutation({
  admin,
  draftOrderInput,
}: {
  admin: { shop: string; accessToken: string }
  draftOrderInput: DraftOrderInput
}) {
  try {
    const DRAFT_ORDER_MUTATION = `
        mutation DraftOrderCreate($input: DraftOrderInput!) {
        draftOrderCreate(input: $input) {
            draftOrder {
              id
              name
              status
              invoiceUrl
              customer {
                displayName
                defaultEmailAddress {
                  emailAddress
                }
              }
              subtotalPriceSet {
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
              taxesIncluded
              totalTaxSet {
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
            input: draftOrderInput,
          },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error('❌ Shopify GraphQL error:', result.errors)
      throw new Error('Shopify GraphQL request failed')
    }

    const draftOrderCreate = result.data?.draftOrderCreate

    if (!draftOrderCreate) {
      throw new Error('draftOrderCreate payload is missing')
    }

    if (draftOrderCreate.userErrors?.length) {
      const message = draftOrderCreate.userErrors
        .map((error: { message: string }) => error.message)
        .join(', ')
      throw new Error(
        message || 'Shopify draftOrderCreate returned user errors'
      )
    }

    return draftOrderCreate.draftOrder;
  } catch (error) {
    console.error('❌ Error creating Shopify order:', error)
    throw error
  }
}
