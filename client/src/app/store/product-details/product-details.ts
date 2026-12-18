import { Component, DestroyRef, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BreadcrumbService } from '../../shared/breadcrumb/breadcrumb';
import { IProduct } from '../../shared/models/product';
import { StoreState } from '../store-state';
import { BasketService } from '../../basket/basket-state';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails implements OnInit, OnDestroy {
  private readonly storeService = inject(StoreState);
  private readonly basketService = inject(BasketService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly destroyRef = inject(DestroyRef);

  readonly product = signal<IProduct | undefined>(undefined);
  readonly isLoading = signal(true);
  readonly quantity = signal(1);
  readonly addedFeedback = signal(false);

  ngOnInit(): void {
    this.activatedRoute.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const productId = params.get('id');
      if (productId) {
        this.loadProduct(productId);
      } else {
        this.isLoading.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.breadcrumbService.clear('@product');
  }

  loadProduct(productId: string): void {
    this.isLoading.set(true);
    this.quantity.set(1);
    this.breadcrumbService.clear('@product');

    this.storeService
      .getProductById(productId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (product) => {
          this.product.set(product);
          if (product?.name) {
            this.breadcrumbService.set('@product', product.name);
          }
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error fetching product details:', error);
          this.isLoading.set(false);
        },
      });
  }

  incrementQuantity(): void {
    this.quantity.update((q) => q + 1);
  }

  decrementQuantity(): void {
    this.quantity.update((q) => (q > 1 ? q - 1 : 1));
  }

  addToCart(): void {
    const currentProduct = this.product();
    if (!currentProduct) return;

    this.basketService.addItemToBasket(currentProduct, this.quantity());
    this.addedFeedback.set(true);

    setTimeout(() => {
      this.addedFeedback.set(false);
    }, 1600);
  }
}
