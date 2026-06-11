import { Injectable, computed, inject, signal } from "@angular/core";
import { OrderService } from "../services/order.service";
import { Order } from "../models/order.model";

export interface OrderFilters {
  status: Order["status"] | "all";
  dateFrom: string;
  dateTo: string;
}

@Injectable({ providedIn: "root" })
export class OrderStore {
  private readonly service = inject(OrderService);
  private readonly _orders = signal<Order[]>([]);

  readonly filters = signal<OrderFilters>({
    status: "all",
    dateFrom: "",
    dateTo: "",
  });
  readonly selectedOrderId = signal<number | null>(null);

  readonly orders = computed(() => this._orders());

  readonly filteredOrders = computed(() => {
    const f = this.filters();
    let items = this._orders();

    if (f.status !== "all") {
      items = items.filter((o) => o.status === f.status);
    }
    if (f.dateFrom) {
      const from = new Date(f.dateFrom).getTime();
      items = items.filter((o) => new Date(o.date).getTime() >= from);
    }
    if (f.dateTo) {
      const to = new Date(f.dateTo).getTime();
      items = items.filter((o) => new Date(o.date).getTime() <= to);
    }
    return items;
  });

  readonly selectedOrder = computed(
    () => this._orders().find((o) => o.id === this.selectedOrderId()) ?? null,
  );

  readonly revenue = computed(() =>
    this._orders().reduce((sum, o) => sum + o.total, 0),
  );

  constructor() {
    this._orders.set(this.service.orders());
  }

  selectOrder(id: number): void {
    this.selectedOrderId.set(id);
  }

  closePanel(): void {
    this.selectedOrderId.set(null);
  }

  updateStatus(id: number, status: Order["status"]): void {
    this._orders.update((items) =>
      items.map((o) => (o.id === id ? { ...o, status } : o)),
    );
  }

  setFilter<K extends keyof OrderFilters>(
    key: K,
    value: OrderFilters[K],
  ): void {
    this.filters.update((f) => ({ ...f, [key]: value }));
  }
}
