// admin api discountNodes mutation
import { apiVersion } from '~/shopify.server'

export async function getDiscountCodesMutation({
  admin,
  input,
}: {
  admin: { shop: string; accessToken: string }
  input: {
    limit: number
    query: string
  }
}) {
  try {
    const GET_DISCOUNT_CODES = `
        query GetDiscountCodes($limit: Int!, $query: String!) {
            discountNodes(first: $limit, query: $query) {
                edges {
                node {
                    id
                    discount {
                    __typename
                    ... on DiscountCodeBasic {
                        title
                        summary
                        status
                        codes(first: 10) {
                        nodes {
                            code
                        }
                        }
                        startsAt
                        endsAt
                        asyncUsageCount
                    }
                    ... on DiscountCodeBxgy {
                        title
                        summary
                        status
                        codes(first: 10) {
                        nodes {
                            code
                        }
                        }
                        startsAt
                        endsAt
                        asyncUsageCount
                    }
                    ... on DiscountCodeFreeShipping {
                        title
                        summary
                        status
                        codes(first: 10) {
                        nodes {
                            code
                        }
                        }
                        startsAt
                        endsAt
                        asyncUsageCount
                    }
                    }
                }
                }
                pageInfo {
                hasNextPage
                endCursor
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
          query: GET_DISCOUNT_CODES,
          variables: {
            ...input
          },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error('❌ Shopify GraphQL error:', result.errors)
      throw new Error('Shopify GraphQL request failed')
    }

    const discountNodes = result.data?.discountNodes

    if (!discountNodes) {
      throw new Error('discountNodes payload is missing')
    }

    if (discountNodes.userErrors?.length) {
      const message = discountNodes.userErrors
        .map((error: { message: string }) => error.message)
        .join(', ')
      throw new Error(
        message || 'Shopify discountNodes returned user errors'
      )
    }

    return discountNodes;
  } catch (error) {
    console.error('❌ Error creating Shopify order:', error)
    throw error
  }
}
