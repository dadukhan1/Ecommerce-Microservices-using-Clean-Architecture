// orders/orders.routes.ts
import { Routes } from '@angular/router';
import { Order } from './order';

export const ORDER_ROUTES: Routes = [
  {
    path: '',
    component: Order,
    data: { breadcrumb: null },
  },
];
