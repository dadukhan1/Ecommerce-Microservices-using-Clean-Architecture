
import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IOrder } from '../shared/models/order';
import { OrderService } from './order-state';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order.html',
  styleUrl: './order.scss',
})
export class Order implements OnInit {
  private readonly orderService = inject(OrderService);

  readonly orders = signal<IOrder[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly selectedOrder = signal<IOrder | null>(null);
  readonly filter = signal<'ALL' | 'PAID' | 'PENDING' | 'FAILED'>('ALL');

  readonly filteredOrders = computed(() => {
    const f = this.filter();
    const list = this.orders();

    if (f === 'ALL') return list;

    return list.filter((o) =>
      (o.status ?? 'Pending').toUpperCase().includes(f),
    );
  });

  readonly totalSpend = computed(() =>
    this.orders().reduce((sum, o) => sum + (o.totalPrice || 0), 0),
  );

  ngOnInit(): void {
    const userName = localStorage.getItem('basket_username') || 'guest';

    console.log('Orders component initialized for user:', userName);

    this.loadOrders(userName);
  }

  loadOrders(userName: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.orderService.getOrdersByUser(userName).subscribe({
      next: (data) => {
        this.orders.set(data ?? []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load orders:', err);

        this.error.set(
          'Orders could not be loaded. Please try again.',
        );

        this.loading.set(false);
      },
    });
  }

  openDetail(order: IOrder): void {
    this.selectedOrder.set(order);
  }

  closeDetail(): void {
    this.selectedOrder.set(null);
  }

  cancelOrder(order: IOrder): void {
    this.orderService.deleteOrder(order.id).subscribe({
      next: () => {
        this.orders.update((list) =>
          list.filter((x) => x.id !== order.id),
        );

        if (this.selectedOrder()?.id === order.id) {
          this.closeDetail();
        }
      },
      error: (err) => {
        console.error('Failed to cancel order:', err);
      },
    });
  }

  statusClass(status?: string): string {
    const s = (status ?? 'Pending').toLowerCase();

    if (
      s.includes('paid') ||
      s.includes('complete') ||
      s.includes('success')
    ) {
      return 'mini-chip--mint';
    }

    if (s.includes('fail') || s.includes('cancel')) {
      return 'mini-chip--danger';
    }

    return 'mini-chip--amber';
  }
}
