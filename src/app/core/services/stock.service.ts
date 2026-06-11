// core/services/stock-websocket.service.ts
import { Injectable, OnDestroy, inject } from "@angular/core";
import { Subscription, interval } from "rxjs";
import { StockUpdateBus } from "./stock-update.bus";

@Injectable({ providedIn: "root" })
export class StockWebSocketService implements OnDestroy {
  private readonly bus = inject(StockUpdateBus);
  private subscription: Subscription | null = null;

  // productIds fed in from the store after load() resolves
  connect(getProductIds: () => number[]): void {
    if (this.subscription) return;

    this.subscription = interval(2000).subscribe(() => {
      const ids = getProductIds();
      if (!ids.length) return;

      const productId = ids[Math.floor(Math.random() * ids.length)];
      const stock = Math.floor(Math.random() * 100);

      this.bus.updates$.next({ productId, stock });
    });
  }

  disconnect(): void {
    this.subscription?.unsubscribe();
    this.subscription = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
