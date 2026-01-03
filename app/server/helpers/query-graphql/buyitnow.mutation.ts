const a = `
mutation cartCreate(
  $input: CartInput!
  $country: CountryCode
  $language: LanguageCode
  $withCarrierRates: Boolean = false
) @inContext(country: $country, language: $language) {
  result: cartCreate(input: $input) {
    ... @defer(if: $withCarrierRates) {
      cart {
        ...CartParts
      }
      errors: userErrors {
        ... on CartUserError {
          message
          field
          code
        }
      }
      warnings: warnings {
        ... on CartWarning {
          code
        }
      }
    }
  }
}

fragment CartParts on Cart {
  id
  checkoutUrl
  deliveryGroups(first: 10, withCarrierRates: $withCarrierRates) {
    edges {
      node {
        id
        groupType
        selectedDeliveryOption {
          code
          title
          handle
          deliveryPromise
          deliveryMethodType
          estimatedCost {
            amount
            currencyCode
          }
        }
        deliveryOptions {
          code
          title
          handle
          deliveryPromise
          deliveryMethodType
          estimatedCost {
            amount
            currencyCode
          }
        }
      }
    }
  }

  cost {
    subtotalAmount {
      amount
      currencyCode
    }
    totalAmount {
      amount
      currencyCode
    }
    totalTaxAmount {
      amount
      currencyCode
    }
    totalDutyAmount {
      amount
      currencyCode
    }
  }

  discountAllocations {
    discountedAmount {
      amount
      currencyCode
    }
    ... on CartCodeDiscountAllocation {
      code
    }
    ... on CartAutomaticDiscountAllocation {
      title
    }
    ... on CartCustomDiscountAllocation {
      title
    }
  }

  discountCodes {
    code
    applicable
  }

  lines(first: 10) {
    edges {
      node {
        quantity
        cost {
          subtotalAmount {
            amount
            currencyCode
          }
          totalAmount {
            amount
            currencyCode
          }
        }

        discountAllocations {
          discountedAmount {
            amount
            currencyCode
          }
          ... on CartCodeDiscountAllocation {
            code
          }
          ... on CartAutomaticDiscountAllocation {
            title
          }
          ... on CartCustomDiscountAllocation {
            title
          }
        }

        merchandise {
          ... on ProductVariant {
            requiresShipping
          }
        }

        sellingPlanAllocation {
          priceAdjustments {
            price {
              amount
              currencyCode
            }
          }
          sellingPlan {
            billingPolicy {
              ... on SellingPlanRecurringBillingPolicy {
                interval
                intervalCount
              }
            }
            priceAdjustments {
              orderCount
            }
            recurringDeliveries
          }
        }
      }
    }
  }
}
`;
