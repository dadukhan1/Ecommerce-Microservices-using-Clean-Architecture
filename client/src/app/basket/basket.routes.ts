import { Routes } from '@angular/router';
import { Basket } from './basket';
import { Checkout } from '../checkout/checkout';
import { authGuard } from '../core/guards/auth-guard';

export const BASKET_ROUTES: Routes = [
  {
    path: '',
    component: Basket,
    title: 'Basket',
    data: { breadcrumb: null },
  },
  {
    path: 'checkout',
    component: Checkout,
    title: 'Checkout',
    canActivate: [authGuard],
    data: { breadcrumb: 'Checkout' },
  },
];
