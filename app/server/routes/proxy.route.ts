import { AutoRouter, json, cors } from 'itty-router'
import { orderRoute } from './order.route'
import { discountRoute } from './discount.route'
import { customerRoute } from './customer.route'

const router = AutoRouter()

// Setup CORS
const corsMiddleware = cors({
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  origin: ['*'], // App Proxy cần mở
})

// Handle OPTIONS preflight requests
router.options('*', corsMiddleware.preflight)

// #region Order Routes
router.post('/orders/create-order', orderRoute.createOrder)
router.post('/orders/create-draft-order', orderRoute.createDraftOrder)
router.post('/orders/update-draft-order', orderRoute.updateDraftOrder)
router.post('/orders/complete-draft-order', orderRoute.completeDraftOrder)
// Public GET order by ID: /orders/:id
router.get('/orders/:id', orderRoute.getOrderPublic)
// #endregion Order Routes

// #region Discount Routes
router.post('/discounts/get-discount-codes', discountRoute.getDiscountCodes)
// #endregion Discount Routes

// #region Customer Routes
router.post('/customers/create', customerRoute.createCustomer)
// #endregion Customer Routes
// GET / (test endpoint)
router.get('/', (request) => {
  const url = new URL(request.url)
  const shop = url.searchParams.get('shop') ?? ''

  return json({
    success: true,
    message: 'App Proxy is working!',
    shop,
    timestamp: new Date().toISOString(),
  })
})

// 404 handler
router.all('*', () =>
  json(
    {
      success: false,
      error: 'Endpoint not found',
    },
    { status: 404 }
  )
)

export async function handleProxyRoute(
  request: any,
  path: string
): Promise<Response> {
  const url = new URL(request.url)
  url.pathname = `/${path}`
  const opts: any = {
    method: request.method,
    headers: request.headers,
  }

  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    opts.body = await request.text()
    opts.duplex = 'half'
  }

  const modifiedRequest = new Request(url.toString(), opts)

  const response = await router.fetch(modifiedRequest)
  // Apply CORS headers to all responses
  return corsMiddleware.corsify(response, modifiedRequest)
}
