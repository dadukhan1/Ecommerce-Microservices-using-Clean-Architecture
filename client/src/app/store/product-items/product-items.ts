import { Component, inject, Input } from '@angular/core';
import { IProduct } from '../../shared/models/product';
import { RouterLink } from '@angular/router';
import { BasketService } from '../../basket/basket-state';

@Component({
  selector: 'app-product-items',
  imports: [RouterLink],
  templateUrl: './product-items.html',
  styleUrl: './product-items.scss',
})
export class ProductItems {
  private readonly basketService = inject(BasketService);
  @Input() product?: IProduct;

  addItemToBasket() {
    this.product && this.basketService.addItemToBasket(this.product);
  }
}
