import { apiVersion } from '~/shopify.server'

export async function customerGetByEmailQuery({
  admin,
  email,
}: {
  admin: { shop: string; accessToken: string }
  email: string
}) {
  try {
    const GET_CUSTOMER_BY_EMAIL_QUERY = `
        query getCustomerByEmail($query: String!) {
            customers(first: 1, query: $query) {
                edges {
                    node {
                        id
                        email
                        firstName
                        lastName
                        phone
                    }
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
          query: GET_CUSTOMER_BY_EMAIL_QUERY,
          variables: {
            query: `email:${email}`,
          },
        }),
      }
    )

    const result = await response.json()

    if (!response.ok || result.errors?.length) {
      console.error('❌ Shopify GraphQL error:', result.errors)
      throw new Error('Shopify GraphQL request failed')
    }

    const customers = result.data?.customers
    return customers?.edges?.[0]?.node || null
  } catch (error) {
    console.error('❌ Error getting customer by email:', error)
    throw error
  }
}

