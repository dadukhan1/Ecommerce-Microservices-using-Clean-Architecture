import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IOrder } from '../shared/models/order';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8010';

  getOrdersByUser(userName: string): Observable<IOrder[]> {
    return this.http.get<IOrder[]>(`${this.baseUrl}/Order/${encodeURIComponent(userName)}`);
  }

  deleteOrder(orderId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/Order/${orderId}`);
  }
}