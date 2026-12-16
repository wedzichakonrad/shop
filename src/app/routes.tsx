import type { RouteObject } from 'react-router'

import { RootLayout } from '@/components/layout/RootLayout'
import { CartPage } from '@/pages/CartPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProductPage } from '@/pages/ProductPage'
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
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
