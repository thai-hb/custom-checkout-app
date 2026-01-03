import { json } from "itty-router";
import { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { handleProxyRoute } from "~/server/routes/proxy.route";

export async function action({ request, params }: ActionFunctionArgs) {
  const path = params["*"] || "";
  console.log('🚀 action called with path:', path);
  return handleProxyRoute(request, path);
}

export async function loader({ request, params }: LoaderFunctionArgs) {
  const path = params["*"] || "";
  console.log('🚀 loader called with path:', path);
  return handleProxyRoute(request, path);
}