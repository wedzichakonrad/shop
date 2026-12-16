import { Outlet, type RouteObject } from 'react-router'

import { RootLayout } from '@/components/layout/RootLayout'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { AccountPage } from '@/pages/AccountPage'
import { CartPage } from '@/pages/CartPage'
import { ContactPage } from '@/pages/ContactPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { OrderPage } from '@/pages/OrderPage'
import { ProductPage } from '@/pages/ProductPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ShopPage } from '@/pages/ShopPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'sklep', element: <ShopPage /> },
      { path: 'produkt/:slug', element: <ProductPage /> },
      { path: 'koszyk', element: <CartPage /> },
      { path: 'kontakt', element: <ContactPage /> },
      { path: 'logowanie', element: <LoginPage /> },
      { path: 'rejestracja', element: <RegisterPage /> },
      {
        path: 'konto',
        element: (
          <RequireAuth>
            <AccountPage />
          </RequireAuth>
        ),
      },
      {
        path: 'konto/zamowienia/:id',
        element: (
          <RequireAuth>
            <OrderPage />
          </RequireAuth>
        ),
      },
      {
        // The shop panel is lazy-loaded, so customers never download its code.
        path: 'panel',
        element: (
          <RequireAuth adminOnly>
            <Outlet />
          </RequireAuth>
        ),
        children: [
          {
            lazy: async () => ({
              Component: (await import('@/pages/admin/AdminLayout')).AdminLayout,
            }),
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminOrdersPage')).AdminOrdersPage,
                }),
              },
              {
                path: 'zamowienia/:id',
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminOrderPage')).AdminOrderPage,
                }),
              },
              {
                path: 'wiadomosci',
                lazy: async () => ({
                  Component: (await import('@/pages/admin/AdminMessagesPage')).AdminMessagesPage,
                }),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
