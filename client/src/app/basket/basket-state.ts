import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
// import { AcntService } from '../account/acnt.service';
import { Basket, IBasket, IBasketItem } from '../shared/models/basket';
import { IProduct } from '../shared/models/product';

@Injectable({ providedIn: 'root' })
export class BasketService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly baseUrl = 'http://localhost:8010';

  private readonly basketSignal = signal<Basket | null>(null);

  readonly basket = this.basketSignal.asReadonly();
  readonly itemCount = computed(
    () => this.basketSignal()?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
  );

  getBasket(username: string): void {
    const user = username || localStorage.getItem('basket_username') || 'guest'; // todo set  real username
    this.http.get<Basket>(`${this.baseUrl}/Basket/${user}`).subscribe({
      next: (basket) => this.basketSignal.set(basket),
      error: (err) => console.error('Failed to load basket:', err),
    });
  }

  setBasket(basket: IBasket): void {
    const payload: IBasket = {
      ...basket,
      userName: basket.userName?.trim() || 'guest',
    };
    this.http.post<Basket>(`${this.baseUrl}/Basket`, payload).subscribe({
      next: (updated) => this.basketSignal.set(updated),
      error: (err) => console.error('Failed to save basket:', err),
    });
  }

  async checkoutBasket(basket: IBasket): Promise<void> {
    const activeUser = basket.userName || localStorage.getItem('basket_username') || 'guest';

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'X-Username': activeUser,
    });

    await firstValueFrom(this.http.post(`${this.baseUrl}/Basket/Checkout`, basket, { headers }));
    this.basketSignal.set(null);
    // localStorage.removeItem('basket_username');
    await this.router.navigateByUrl('/');
  }

  getCurrentBasket(): Basket | null {
    return this.basketSignal();
  }

  addItemToBasket(product: IProduct, quantity = 1): void {
    const current = this.getCurrentBasket() ?? this.createBasket();
    const mapped = this.mapProductToBasketItem(product);
    const updatedItems = this.upsertItem(current.items, mapped, quantity);
    this.setBasket({ ...current, items: updatedItems });
  }

  incrementItemQuantity(item: IBasketItem): void {
    const current = this.getCurrentBasket();
    if (!current) return;
    const updatedItems = current.items.map((x) =>
      x.productId === item.productId ? { ...x, quantity: x.quantity + 1 } : x,
    );
    this.setBasket({ ...current, items: updatedItems });
  }

  decrementItemQuantity(item: IBasketItem): void {
    const current = this.getCurrentBasket();
    if (!current) return;
    const target = current.items.find((x) => x.productId === item.productId);
    if (!target) return;

    if (target.quantity > 1) {
      const updatedItems = current.items.map((x) =>
        x.productId === item.productId ? { ...x, quantity: x.quantity - 1 } : x,
      );
      this.setBasket({ ...current, items: updatedItems });
    } else {
      this.removeItemFromBasket(item);
    }
  }

  removeItemFromBasket(item: IBasketItem): void {
    const current = this.getCurrentBasket();
    if (!current) return;
    const filtered = current.items.filter((x) => x.productId !== item.productId);
    if (filtered.length > 0) {
      this.setBasket({ ...current, items: filtered });
    } else {
      this.deleteBasket(current.userName);
    }
  }

  deleteBasket(userName: string): void {
    this.http.delete(`${this.baseUrl}/Basket/${userName}`).subscribe({
      next: () => {
        this.basketSignal.set(null);
        localStorage.removeItem('basket_username');
      },
      error: (err) => console.error('Error occurred while deleting basket:', err),
    });
  }

  private upsertItem(
    items: IBasketItem[],
    itemToAdd: IBasketItem,
    quantity: number,
  ): IBasketItem[] {
    const exists = items.some((x) => x.productId === itemToAdd.productId);
    if (exists) {
      return items.map((x) =>
        x.productId === itemToAdd.productId ? { ...x, quantity: x.quantity + quantity } : x,
      );
    }
    return [...items, { ...itemToAdd, quantity }];
  }

  private createBasket(): Basket {
    const basket = new Basket();
    const username = basket.userName || localStorage.getItem('basket_username') || 'guest';
    basket.userName = username;
    localStorage.setItem('basket_username', username);
    return basket;
  }

  private mapProductToBasketItem(item: IProduct): IBasketItem {
    return {
      productId: item.id,
      productName: item.name,
      price: item.price,
      imageFile: item.imageFile,
      quantity: 0,
    };
  }
  clearLocalBasket(): void {
    this.basketSignal.set(null);
    localStorage.removeItem('basket_username');
  }
}
