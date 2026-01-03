/**
 * Types cho Dropstore và Shopify products
 */

import { ProductCreateInput } from "../../types/admin.types";

export interface DropstoreProduct {
  id: string;
  title: string;
  tags: string[];
  bodyHtml: string;
  options: Array<{
    id: string;
    name: string;
    values: string[];
  }>;
  handle: string;
  productType: string;
  deleted: boolean;
  published: boolean;
  imageSrcs: string[];
  store: string;
  catalog: string;
  variantDefault: {
    id: string;
    title: string;
    option1: string;
    option2?: string;
    option3?: string;
    price: number;
    sku: string;
    barcode: string;
    inventoryQuantity: number;
    weight: number;
    weightUnit: string;
    compareAtPrice: number;
    imageSrc: string;
    inventoryPolicy: string;
  };
  metafieldsGlobalUrl?: string;
}

export interface ConvertedProduct {
  dropstoreId: string;
  dropstoreData: DropstoreProduct;
  shopifyData: ProductCreateInput;
}