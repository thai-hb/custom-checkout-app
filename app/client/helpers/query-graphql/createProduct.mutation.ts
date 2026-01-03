import { ProductCreateInput } from "~/types/admin.types"

export async function createProductMutation({admin, product } : {admin: any, product: ProductCreateInput}) {
  const response = await admin.graphql(
    `#graphql
          mutation createProduct($product: ProductCreateInput!) {
            productCreate(product: $product) {
              product {
                id
                title
                handle
                status
                descriptionHtml
                vendor
                productType
                tags
                metafields(first: 10) {
                  nodes {
                    id
                    namespace
                    key
                    value
                    type
                  }
                }
                options {
                  id
                  name
                  position
                  values
                  linkedMetafield {
                    namespace
                    key
                  }
                }
              }
              userErrors {
                field
                message
              }
            }
          }`,
    {
      variables: {
        product,
      },
    }
  )

  const responseJson = await response.json()

  if (responseJson.data?.productCreate?.userErrors?.length) {
    return {
      error: 'Failed to create product',
      userErrors: responseJson?.data?.productCreate?.userErrors,
    }
  }

  return {
    createdProduct: responseJson.data?.productCreate?.product,
    success: true,
  }
}
