import { Component, inject } from '@angular/core';
import { BasketService } from './basket-state';
import { IBasketItem } from '../shared/models/basket';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { OrderSummary } from '../shared/order-summary/order-summary';

@Component({
  selector: 'app-basket',
  imports: [RouterLink, CurrencyPipe, OrderSummary],
  templateUrl: './basket.html',
  styleUrl: './basket.scss',
})
export class Basket {
  protected readonly basketService = inject(BasketService);

  removeBasketItem(item: IBasketItem) {
    this.basketService.removeItemFromBasket(item);
  }

  incrementItem(item: IBasketItem) {
    this.basketService.incrementItemQuantity(item);
  }

  decrementItem(item: IBasketItem) {
    this.basketService.decrementItemQuantity(item);
  }
}
