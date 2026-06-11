import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { CartStore } from "../../../core/stores/cart.store";
import { Product } from "../../../core/models/product.model";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card" *ngIf="product() as p">
      <div class="grid two">
        <img
          [src]="p.thumbnail"
          [alt]="p.title"
          style="width:100%;border-radius:12px;"
        />
        <div>
          <h1>{{ p.title }}</h1>
          <p>{{ p.description }}</p>
          <p>{{ p.category }} · Stock: {{ p.stock }}</p>
          <p>
            <strong>{{ p.price | currency: "USD" }}</strong>
          </p>
          <label
            >Quantity
            <input
              class="input"
              type="number"
              min="1"
              [value]="quantity()"
              (input)="onQty($event)"
          /></label>
          <div class="toolbar" style="margin-top:12px;">
            <button
              class="btn primary"
              [disabled]="p.stock === 0"
              (click)="add(p)"
            >
              {{ p.stock === 0 ? "Notify Me" : "Add To Cart" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailsComponent {
  readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly cart = inject(CartStore);
  readonly quantity = signal(1);
  readonly product = signal(this.route.snapshot.data["product"] as Product);
  onQty(event: Event): void {
    this.quantity.set(Number((event.target as HTMLInputElement).value) || 1);
  }
  add(p: Product): void {
    if (p.stock === 0) return;
    this.cart.add(p, this.quantity());
    this.router.navigate(["/shop/checkout/step/1"]);
  }
}
