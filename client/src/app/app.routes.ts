import { Routes } from '@angular/router';
import { Home } from './home/home';
import { NotFound } from './core/not-found/not-found';
import { UnAuthenticated } from './core/un-authenticated/un-authenticated';
import { ServerError } from './core/server-error/server-error';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    data: { breadcrumb: 'Home' },
  },
  {
    path: 'not-found',
    component: NotFound,
    data: { breadcrumb: 'Not Found' },
  },
  {
    path: 'un-authenticated',
    component: UnAuthenticated,
    data: { breadcrumb: 'Unauthenticated' },
  },
  {
    path: 'server-error',
    component: ServerError,
    data: { breadcrumb: 'Server Error' },
  },
  {
    path: 'store',
    data: { breadcrumb: 'Store' },
    loadChildren: () => import('./store/store.routes').then((m) => m.STORE_ROUTES),
  },
  {
    path: 'basket',
    data: { breadcrumb: 'Basket' },
    loadChildren: () => import('./basket/basket.routes').then((m) => m.BASKET_ROUTES),
  },
  {
    path: 'account',
    data: { breadcrumb: 'Account' },
    loadChildren: () => import('./account/account.routes').then((m) => m.ACCOUNT_ROUTES),
  },
  {
    path: 'order',
    data: { breadcrumb: 'Orders' },
    loadChildren: () => import('./order/order.routes').then((m) => m.ORDER_ROUTES),
  },
  {
    path: '**',
    component: NotFound,
    data: { breadcrumb: 'Not Found' },
  },
];
