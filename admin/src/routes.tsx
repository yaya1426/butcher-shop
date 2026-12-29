import { createBrowserRouter } from 'react-router'
import { PageLoading } from './components/ui/PageLoading.tsx'
import { AdminLayout } from './containers/AdminLayout/AdminLayout.tsx'
import { adminLayoutLoader, logoutAction } from './containers/AdminLayout/AdminLayout.data.ts'
import { ErrorPage } from './containers/ErrorPage/ErrorPage.tsx'
import { NotFoundPage } from './containers/ErrorPage/NotFoundPage.tsx'
import { HomePage } from './containers/HomePage/HomePage.tsx'
import { loginAction, loginLoader } from './containers/LoginPage/LoginPage.data.ts'
import { LoginPage } from './containers/LoginPage/LoginPage.tsx'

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
              { index: true, Component: HomePage },
              { path: '*', Component: NotFoundPage },
            ],
          },
        ],
      },
    ],
  },
])
