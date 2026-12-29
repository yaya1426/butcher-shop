import { createBrowserRouter, redirect } from 'react-router'
import { PageLoading } from './components/ui/PageLoading.tsx'
import { AdminLayout } from './containers/AdminLayout/AdminLayout.tsx'
import { adminLayoutLoader, logoutAction } from './containers/AdminLayout/AdminLayout.data.ts'
import { catalogAction, catalogLoader } from './containers/CatalogPage/CatalogPage.data.ts'
import { CatalogPage } from './containers/CatalogPage/CatalogPage.tsx'
import { ErrorPage } from './containers/ErrorPage/ErrorPage.tsx'
import { NotFoundPage } from './containers/ErrorPage/NotFoundPage.tsx'
import { loginAction, loginLoader } from './containers/LoginPage/LoginPage.data.ts'
import { LoginPage } from './containers/LoginPage/LoginPage.tsx'
import { orderAction, orderLoader } from './containers/OrderPage/OrderPage.data.ts'
import { OrderPage } from './containers/OrderPage/OrderPage.tsx'
import { ordersLoader } from './containers/OrdersPage/OrdersPage.data.ts'
import { OrdersPage } from './containers/OrdersPage/OrdersPage.tsx'
import {
  editProductLoader,
  imageAction,
  newProductLoader,
  saveProductAction,
} from './containers/ProductFormPage/ProductFormPage.data.ts'
import { ProductFormPage } from './containers/ProductFormPage/ProductFormPage.tsx'
import { productStockAction, productStockLoader } from './containers/ProductStockPage/ProductStockPage.data.ts'
import { ProductStockPage } from './containers/ProductStockPage/ProductStockPage.tsx'
import { productsAction, productsLoader } from './containers/ProductsPage/ProductsPage.data.ts'
import { ProductsPage } from './containers/ProductsPage/ProductsPage.tsx'
import { areasAction, settingsAction, settingsLoader } from './containers/SettingsPage/SettingsPage.data.ts'
import { SettingsPage } from './containers/SettingsPage/SettingsPage.tsx'

export const router = createBrowserRouter([
  {
    ErrorBoundary: ErrorPage,
    HydrateFallback: PageLoading,
    children: [
      { path: '/login', loader: loginLoader, action: loginAction, Component: LoginPage },
      { path: '/logout', action: logoutAction, loader: () => Response.redirect('/', 302) },
      {
        path: '/',
        id: 'admin',
        loader: adminLayoutLoader,
        Component: AdminLayout,
        children: [
          {
            // Errors inside a page keep the header and the navigation.
            ErrorBoundary: ErrorPage,
            children: [
              { index: true, loader: () => redirect('/orders'), Component: PageLoading },
              { path: 'orders', loader: ordersLoader, Component: OrdersPage },
              { path: 'orders/:id', loader: orderLoader, action: orderAction, Component: OrderPage },
              { path: 'products', loader: productsLoader, action: productsAction, Component: ProductsPage },
              {
                path: 'products/new',
                loader: newProductLoader,
                action: saveProductAction,
                Component: ProductFormPage,
              },
              {
                path: 'products/:id',
                loader: editProductLoader,
                action: saveProductAction,
                Component: ProductFormPage,
              },
              { path: 'products/:id/image', action: imageAction, loader: () => redirect('/products') },
              {
                path: 'products/:id/stock',
                loader: productStockLoader,
                action: productStockAction,
                Component: ProductStockPage,
              },
              { path: 'catalog', loader: catalogLoader, action: catalogAction, Component: CatalogPage },
              { path: 'settings', loader: settingsLoader, action: settingsAction, Component: SettingsPage },
              { path: 'settings/areas', action: areasAction, loader: () => redirect('/settings') },
              { path: '*', Component: NotFoundPage },
            ],
          },
        ],
      },
    ],
  },
])
