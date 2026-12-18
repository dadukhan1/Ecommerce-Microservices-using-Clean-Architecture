import { Component, computed, inject } from '@angular/core';
import { BasketService } from '../../basket/basket-state';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-order-summary',
  imports: [CurrencyPipe],
  templateUrl: './order-summary.html',
  styleUrl: './order-summary.scss',
})
export class OrderSummary {
  readonly basketService = inject(BasketService);

  readonly shipping = computed(() => {
    const subtotal = this.subtotal();
    if (subtotal === 0) {
      return 0;
    }
    return subtotal > 10000 ? 0 : 300; // Adjust shipping rule as needed
  });

  readonly subtotal = computed(
    () =>
      this.basketService
        .basket()
        ?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0,
  );

  readonly total = computed(() => this.subtotal() + this.shipping());
}
