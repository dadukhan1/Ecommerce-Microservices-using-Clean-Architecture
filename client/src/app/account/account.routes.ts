import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';

export const ACCOUNT_ROUTES: Routes = [
  { path: 'login', component: Login, data: { breadcrumb: 'Login' } },
  { path: 'register', component: Register, data: { breadcrumb: 'Register' } },
];
