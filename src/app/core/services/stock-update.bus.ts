// core/services/stock-update.bus.ts
import { Injectable, OnDestroy } from "@angular/core";
import { Subject } from "rxjs";

export interface StockUpdate {
  productId: number;
  stock: number;
}

@Injectable({ providedIn: "root" })
export class StockUpdateBus implements OnDestroy {
  readonly updates$ = new Subject<StockUpdate>();

  ngOnDestroy(): void {
    this.updates$.complete();
  }
}
