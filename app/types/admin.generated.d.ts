/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types';

export type CreateProductMutationVariables = AdminTypes.Exact<{
  product: AdminTypes.ProductCreateInput;
}>;


export type CreateProductMutation = { productCreate?: AdminTypes.Maybe<{ product?: AdminTypes.Maybe<(
      Pick<AdminTypes.Product, 'id' | 'title' | 'handle' | 'status' | 'descriptionHtml' | 'vendor' | 'productType' | 'tags'>
      & { metafields: { nodes: Array<Pick<AdminTypes.Metafield, 'id' | 'namespace' | 'key' | 'value' | 'type'>> }, options: Array<(
        Pick<AdminTypes.ProductOption, 'id' | 'name' | 'position' | 'values'>
        & { linkedMetafield?: AdminTypes.Maybe<Pick<AdminTypes.LinkedMetafield, 'namespace' | 'key'>> }
      )> }
    )>, userErrors: Array<Pick<AdminTypes.UserError, 'field' | 'message'>> }> };

interface GeneratedQueryTypes {
}

interface GeneratedMutationTypes {
  "#graphql\n      mutation createProduct($product: ProductCreateInput!) {\n        productCreate(product: $product) {\n          product {\n            id\n            title\n            handle\n            status\n            descriptionHtml\n            vendor\n            productType\n            tags\n            metafields(first: 10) {\n              nodes {\n                id\n                namespace\n                key\n                value\n                type\n              }\n            }\n            options {\n              id\n              name\n              position\n              values\n              linkedMetafield {\n                namespace\n                key\n              }\n            }\n          }\n          userErrors {\n            field\n            message\n          }\n        }\n      }": {return: CreateProductMutation, variables: CreateProductMutationVariables},
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
