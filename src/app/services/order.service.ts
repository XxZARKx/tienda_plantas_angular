import { Injectable, signal } from '@angular/core';
import { Order } from '../order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orders = signal<Order[]>([]);

  constructor() {
    // Load from local storage if available
    const stored = localStorage.getItem('orders');
    if (stored) {
      try {
        this.orders.set(JSON.parse(stored));
      } catch (e) {
        console.warn('Failed to parse orders from local storage');
      }
    }
  }

  getOrders() {
    return this.orders;
  }

  createOrder(order: Order) {
    this.orders.update(current => {
      const newOrders = [order, ...current];
      this.saveToStorage(newOrders);
      return newOrders;
    });
  }

  private saveToStorage(orders: Order[]) {
    localStorage.setItem('orders', JSON.stringify(orders));
  }
}
