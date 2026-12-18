import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs';
import { BasketService } from '../basket/basket-state';

export interface AuthUser {
  userName: string;
  email?: string;
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const STORAGE_KEY = 'auth_user';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private readonly basketService = inject(BasketService);
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8010/identity/api/auth';

  readonly currentUser = signal<AuthUser | null>(this.loadStoredUser());
  readonly isAuthenticated = computed(() => Boolean(this.currentUser()?.token));
  readonly userName = computed(() => this.currentUser()?.userName ?? 'guest');

  constructor() {
    effect(() => {
      const user = this.currentUser();
      if (user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    });
  }

  login(credentials: LoginPayload) {
    return this.http.post<{ token: string }>(`${this.baseUrl}/login`, credentials).pipe(
      map((res) => ({
        userName: credentials.email,
        email: credentials.email,
        token: res.token,
      })),
      tap((user) => {
        this.currentUser.set(user);

        const guestBasket = this.basketService.getCurrentBasket();
        localStorage.setItem('basket_username', user.userName);

        if (guestBasket && guestBasket.items.length > 0 && guestBasket.userName === 'guest') {
          this.basketService.setBasket({ ...guestBasket, userName: user.userName });
        } else {
          this.basketService.getBasket(user.userName);
        }
      }),
    );
  }

  register(payload: RegisterPayload) {
    return this.http.post<{ message: string }>(`${this.baseUrl}/register`, payload);
  }

  logout(): void {
    this.currentUser.set(null);
    this.basketService.clearLocalBasket();
  }

  private loadStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}
