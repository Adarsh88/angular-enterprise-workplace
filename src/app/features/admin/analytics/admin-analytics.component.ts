import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderStore } from '../../../core/stores/order.store';
import { ProductStore } from '../../../core/stores/product.store';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid three">
      <div class="card"><h3>Total Products</h3><p>{{ productCount() }}</p></div>
      <div class="card"><h3>Total Orders</h3><p>{{ orderCount() }}</p></div>
      <div class="card"><h3>Revenue</h3><p>{{ revenue() | currency:'USD' }}</p></div>
    </div>
    <div class="card" style="margin-top:16px;">
      <h3>Low Stock Products</h3>
      <p>{{ lowStock() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminAnalyticsComponent {
  readonly orders = inject(OrderStore);
  readonly products = inject(ProductStore);
  readonly productCount = computed(() => this.products.products().length);
  readonly orderCount = computed(() => this.orders.orders().length);
  readonly revenue = computed(() => this.orders.revenue());
  readonly lowStock = computed(() => this.products.products().filter((item) => item.stock < 10).length);
}
