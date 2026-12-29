import { type LoaderFunctionArgs, redirect, useRouteLoaderData } from 'react-router'
import { fetchCurrentUser, logOut } from '../../api/auth.ts'
import { fetchStoreInfo } from '../../api/store-info.ts'

export async function storeLoader({ request }: LoaderFunctionArgs) {
  const [user, info] = await Promise.all([fetchCurrentUser(request.signal), fetchStoreInfo(request.signal)])
  return { user, info }
}

export async function logoutAction() {
  await logOut()
  return redirect('/')
}

/** The user and the delivery details, for the pages inside the layout. */
export function useStoreData() {
  const data = useRouteLoaderData<typeof storeLoader>('store')
  if (!data) throw new Error('useStoreData is only for pages inside StoreLayout')
  return data
}
