import { Routes } from '@angular/router';
import { Store } from './store';
import { ProductDetails } from './product-details/product-details';

export const STORE_ROUTES: Routes = [
  { path: '', component: Store, data: { breadcrumb: null } },
  {
    path: ':id',
    component: ProductDetails,
    data: { breadcrumb: '@product' },
  },
];
