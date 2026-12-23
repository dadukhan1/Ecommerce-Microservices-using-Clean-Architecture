import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BasketService } from '../basket/basket-state';
import { AccountService } from '../account/account-service';
import { IBasket } from '../shared/models/basket';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly basketService = inject(BasketService);
  protected readonly accountService = inject(AccountService);

  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly basket = this.basketService.basket;

  readonly subtotal = computed(
    () => this.basket()?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0,
  );
  readonly shippingFee = computed(() => (this.subtotal() > 0 ? 10 : 0));
  readonly total = computed(() => this.subtotal() + this.shippingFee());

  readonly checkoutForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    emailAddress: [
      this.accountService.currentUser()?.email ?? '',
      [Validators.required, Validators.email],
    ],
    addressLine: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    zipCode: ['', Validators.required],
    country: ['Pakistan', Validators.required],
    cardName: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.minLength(16)]],
    expiration: ['', Validators.required],
    cvv: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(4)]],
    paymentMethod: [1, Validators.required],
  });

  async onSubmit(): Promise<void> {
    this.errorMessage.set(null);

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    const currentBasket = this.basket();
    if (!currentBasket || currentBasket.items.length === 0) {
      this.errorMessage.set('Your basket is empty.');
      return;
    }

    this.isSubmitting.set(true);
    try {
      const form = this.checkoutForm.getRawValue();
      const payload = {
        userName: currentBasket.userName,
        totalPrice: this.total(),
        ...form,
        items: currentBasket.items,
      };
      const res = await this.basketService.checkoutBasket(payload as unknown as IBasket);
      await this.router.navigateByUrl('/order');
    } catch {
      this.errorMessage.set('Checkout failed. Please try again.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
