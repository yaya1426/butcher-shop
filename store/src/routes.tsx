import { createBrowserRouter } from 'react-router'
import { PageLoading } from './components/ui/PageLoading.tsx'
import { CartPage } from './containers/CartPage/CartPage.tsx'
import { checkoutAction, checkoutLoader } from './containers/CheckoutPage/CheckoutPage.data.ts'
import { CheckoutPage } from './containers/CheckoutPage/CheckoutPage.tsx'
import { ErrorPage } from './containers/ErrorPage/ErrorPage.tsx'
import { NotFoundPage } from './containers/ErrorPage/NotFoundPage.tsx'
import { loginAction, loginLoader, registerAction } from './containers/LoginPage/LoginPage.data.ts'
import { LoginPage } from './containers/LoginPage/LoginPage.tsx'
import { RegisterPage } from './containers/LoginPage/RegisterPage.tsx'
import { cancelOrderAction, orderLoader } from './containers/OrderPage/OrderPage.data.ts'
import { OrderPage } from './containers/OrderPage/OrderPage.tsx'
import { ordersLoader } from './containers/OrdersPage/OrdersPage.data.ts'
import { OrdersPage } from './containers/OrdersPage/OrdersPage.tsx'
import { productLoader } from './containers/ProductPage/ProductPage.data.ts'
import { ProductPage } from './containers/ProductPage/ProductPage.tsx'
import { productsLoader } from './containers/ProductsPage/ProductsPage.data.ts'
import { ProductsPage } from './containers/ProductsPage/ProductsPage.tsx'
import { logoutAction, shouldReloadStore, storeLoader } from './containers/StoreLayout/StoreLayout.data.ts'
import { StoreLayout } from './containers/StoreLayout/StoreLayout.tsx'

export const router = createBrowserRouter([
  { path: '/logout', action: logoutAction, loader: () => Response.redirect('/', 302) },
  {
    path: '/',
    id: 'store',
    loader: storeLoader,
    shouldRevalidate: shouldReloadStore,
    Component: StoreLayout,
    ErrorBoundary: ErrorPage,
    HydrateFallback: PageLoading,
    children: [
      {
        // Errors inside a page keep the header and the cart.
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, loader: productsLoader, Component: ProductsPage },
          { path: 'products/:id', loader: productLoader, Component: ProductPage },
          { path: 'cart', loader: productsLoader, Component: CartPage },
          { path: 'login', loader: loginLoader, action: loginAction, Component: LoginPage },
          { path: 'register', loader: loginLoader, action: registerAction, Component: RegisterPage },
          { path: 'checkout', loader: checkoutLoader, action: checkoutAction, Component: CheckoutPage },
          { path: 'orders', loader: ordersLoader, Component: OrdersPage },
          { path: 'orders/:id', loader: orderLoader, action: cancelOrderAction, Component: OrderPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
