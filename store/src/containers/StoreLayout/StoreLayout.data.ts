import {
  type LoaderFunctionArgs,
  redirect,
  type ShouldRevalidateFunctionArgs,
  useRouteLoaderData,
} from 'react-router'
import { fetchCurrentUser, logOut } from '../../api/auth.ts'
import { fetchDemoAccount, fetchStoreInfo } from '../../api/store-info.ts'
import { endOrderRequest } from '../../lib/order-request.ts'

export async function storeLoader({ request }: LoaderFunctionArgs) {
  const [user, info, demoAccount] = await Promise.all([
    fetchCurrentUser(request.signal),
    fetchStoreInfo(request.signal),
    fetchDemoAccount(request.signal),
  ])
  return { user, info, isDemo: demoAccount !== null }
}

/** On every page, so that the cart and the checkout never show an old fee or area. */
export function shouldReloadStore({ formMethod, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  return formMethod ? defaultShouldRevalidate : true
}

export async function logoutAction() {
  await logOut()
  endOrderRequest()
  return redirect('/')
}

/** The user and the delivery details, for the pages inside the layout. */
export function useStoreData() {
  const data = useRouteLoaderData<typeof storeLoader>('store')
  if (!data) throw new Error('useStoreData is only for pages inside StoreLayout')
  return data
}
