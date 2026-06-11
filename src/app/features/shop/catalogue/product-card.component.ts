import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  OnDestroy,
  inject,
  signal,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router, RouterLink } from "@angular/router";
import { Subscription } from "rxjs";
import { Product } from "../../../core/models/product.model";
import { CartStore } from "../../../core/stores/cart.store";
import { StockUpdateBus } from "../../../core/services/stock-update.bus";

// OnPush is correct here because ProductCardComponent receives data only through
// @Input() and the StockUpdateBus subscription, both of which update local signals.
// Angular's OnPush skips re-checking this subtree on every parent CD cycle and only
// runs when an @Input reference changes or a signal it reads is dirtied — exactly
// what happens when stock() is updated via the bus. With hundreds of cards in the
// grid, this means only the one card whose stock changed re-renders per WS tick.
@Component({
  selector: "app-product-card",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="product-card">
      <div class="card-img-wrap">
        <img
          [src]="product.thumbnail"
          [alt]="product.title"
          class="card-img"
          loading="lazy"
          decoding="async"
          width="400"
          height="180"
          [attr.fetchpriority]="first ? 'high' : 'auto'"
        />
        <span class="stock-badge" [class]="stockBadgeClass()">
          {{ stockLabel() }}
        </span>
      </div>

      <div class="card-body">
        <p class="card-category">{{ product.category }}</p>
        <h3 class="card-title">{{ product.title }}</h3>
        <p class="card-desc">{{ product.description }}</p>

        <div class="card-footer">
          <strong class="card-price">{{
            product.price | currency: "USD"
          }}</strong>
          <div class="card-actions">
            <a class="btn ghost" [routerLink]="['/shop/products', product.id]"
              >Details</a
            >
            <button
              class="btn primary"
              [disabled]="stock() === 0"
              (click)="add(product)"
            >
              {{ stock() === 0 ? "Notify Me" : "Add to Cart" }}
            </button>
          </div>
        </div>
      </div>
    </article>
  `,
  styles: `
    .product-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition:
        box-shadow 0.2s ease,
        transform 0.2s ease;
      contain: layout style;
      will-change: transform;
    }
    .product-card:hover {
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .card-img-wrap {
      position: relative;
    }
    .card-img {
      width: 100%;
      height: 180px;
      object-fit: cover;
      display: block;
    }

    .stock-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      transition:
        background 0.4s ease,
        color 0.4s ease;
    }
    .stock-badge--ok {
      background: #d1fae5;
      color: #065f46;
    }
    .stock-badge--low {
      background: #fef3c7;
      color: #92400e;
    }
    .stock-badge--out {
      background: #fee2e2;
      color: #991b1b;
    }

    .card-body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }
    .card-category {
      margin: 0;
      font-size: 0.72rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .card-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.3;
    }
    .card-desc {
      margin: 0;
      font-size: 0.82rem;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .card-footer {
      margin-top: auto;
      padding-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .card-price {
      font-size: 1.1rem;
    }
    .card-actions {
      display: flex;
      gap: 8px;
    }
    .card-actions .btn {
      flex: 1;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent implements OnInit, OnDestroy {
  @Input({ required: true }) product!: Product;
  @Input() first = false;
  readonly router = inject(Router);
  readonly quantity = signal(1);

  private readonly cart = inject(CartStore);
  private readonly bus = inject(StockUpdateBus);
  private sub?: Subscription;

  readonly stock = signal(0);

  ngOnInit(): void {
    this.stock.set(this.product.stock);

    // Tap the shared StockUpdateBus from Task 2 — no new stream, no new interval
    this.sub = this.bus.updates$.subscribe(({ productId, stock }) => {
      if (productId === this.product.id) {
        this.stock.set(stock);
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  stockBadgeClass(): string {
    const s = this.stock();
    if (s === 0) return "stock-badge stock-badge--out";
    if (s <= 5) return "stock-badge stock-badge--low";
    return "stock-badge stock-badge--ok";
  }

  stockLabel(): string {
    const s = this.stock();
    if (s === 0) return "Out of stock";
    if (s <= 5) return `Only ${s} left`;
    return `${s} in stock`;
  }

  add(p: Product): void {
    if (p.stock === 0) return;
    this.cart.add(p, this.quantity());
    this.router.navigate(["/shop/checkout/step/1"]);
  }
}
