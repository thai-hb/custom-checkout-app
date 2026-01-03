import axios from "axios";

const baseURL = process.env.BACKEND_URL;
const storeId = process.env.PUBLIC_STORE_ID;

if (!baseURL) throw new Error("Missing BACKEND_URL in .env");
if (!storeId) throw new Error("Missing PUBLIC_STORE_ID in .env");

export const dropstore = axios.create({
  baseURL,
  headers: {
    "x-store-id": storeId,
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15_000,
});

export async function fetchProducts(params: {
  limit?: number;
  page?: number;
  collection?: string;
} = {}) {
  const { limit = 4, page = 1, collection = "all-products" } = params;
  const res = await dropstore.get("/api/v1/products", {
    params: { limit, page, collection },
  });
  return res.data;
}

