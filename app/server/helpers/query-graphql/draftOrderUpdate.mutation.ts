// admin api draftOrderUpdate mutation
import { apiVersion } from "~/shopify.server";
import { DraftOrderInput } from "~/types/admin.types";

export async function draftOrderUpdateMutation({
  admin,
  draftOrderId,
  draftOrderInput,
}: {
  admin: { shop: string; accessToken: string }
  draftOrderId: string
  draftOrderInput: DraftOrderInput
}) {
  try {
    const DRAFT_ORDER_MUTATION = `
        mutation DraftOrderUpdate($input: DraftOrderInput!, $id: ID!) {
        draftOrderUpdate(input: $input, id: $id) {
            draftOrder {
              id
              name
              status
              invoiceUrl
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
            id: draftOrderId,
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

    const draftOrderUpdate = result.data?.draftOrderUpdate

    if (!draftOrderUpdate) {
      throw new Error('draftOrderUpdate payload is missing')
    }

    if (draftOrderUpdate.userErrors?.length) {
      const message = draftOrderUpdate.userErrors
        .map((error: { message: string }) => error.message)
        .join(', ')
      throw new Error(
        message || 'Shopify draftOrderUpdate returned user errors'
      )
    }

    return draftOrderUpdate.draftOrder;
  } catch (error) {
    console.error('❌ Error updating Shopify order:', error)
    throw error
  }
}
