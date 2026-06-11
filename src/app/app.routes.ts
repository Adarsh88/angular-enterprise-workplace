import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';
import { productResolver } from './core/resolvers/product.resolver';

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'shop' },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent) },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'products' },
      { path: 'products', loadComponent: () => import('./features/admin/products/admin-products.component').then((m) => m.AdminProductsComponent) },
      { path: 'orders', loadComponent: () => import('./features/admin/orders/admin-orders.component').then((m) => m.AdminOrdersComponent) },
      { path: 'analytics', loadComponent: () => import('./features/admin/analytics/admin-analytics.component').then((m) => m.AdminAnalyticsComponent) }
    ]
  },
  {
    path: 'shop',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shop/shop-shell.component').then((m) => m.ShopShellComponent),
    children: [
      { path: '', loadComponent: () => import('./features/shop/catalogue/catalogue.component').then((m) => m.CatalogueComponent) },
      { path: 'products/:id', resolve: { product: productResolver }, loadComponent: () => import('./features/shop/product-details/product-details.component').then((m) => m.ProductDetailsComponent) },
      { path: 'checkout/step/:step', loadComponent: () => import('./features/shop/checkout/checkout.component').then((m) => m.CheckoutComponent) },
      { path: 'order-confirmation/:id', loadComponent: () => import('./features/shop/order-confirmation.component').then((m) => m.OrderConfirmationComponent) }
    ]
  },
  { path: '**', redirectTo: 'shop' }
];
