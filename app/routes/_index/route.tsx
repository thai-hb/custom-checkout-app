import type { LoaderFunctionArgs } from 'react-router'
import { redirect, Form, useLoaderData } from 'react-router'

import { login } from '~/shopify.server'

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url)

  if (url.searchParams.get('shop')) {
    throw redirect(`/app?${url.searchParams.toString()}`)
  }

  return { showForm: Boolean(login) }
}

export default function App() {
  const { showForm } = useLoaderData<typeof loader>()

  return (
    <div className="p-1.5">
      <div className="grid gap-8">
        <h1 className="m-0 p-0">A short heading about [your app]</h1>
        <p className="m-0 p-0">
          A tagline about [your app] that describes your value proposition.
        </p>
        {showForm && (
          <Form
            className="flex items-center justify-start mx-auto my-0 gap-4"
            method="post"
            action="/auth/login"
          >
            <label className="grid gap-1 max-w-80 text-left text-sm">
              <span>Shop domain</span>
              <input className="p-1.5" type="text" name="shop" />
              <span>e.g: my-shop-domain.myshopify.com</span>
            </label>
            <button className="p-1.5" type="submit">
              Log in
            </button>
          </Form>
        )}
        <ul className="list-none p-0 pt-12 m-0 flex gap-8 [&_li]:max-w-80 text-left">
          <li>
            <strong>Product feature</strong>. Some detail about your feature and
            its benefit to your customer.
          </li>
          <li>
            <strong>Product feature</strong>. Some detail about your feature and
            its benefit to your customer.
          </li>
          <li>
            <strong>Product feature</strong>. Some detail about your feature and
            its benefit to your customer.
          </li>
        </ul>
      </div>
    </div>
  )
}
