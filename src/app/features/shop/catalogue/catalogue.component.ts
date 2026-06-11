import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ProductStore } from "../../../core/stores/product.store";
import { PerformanceService } from "../../../core/services/performance.service";
import { ProductCardComponent } from "./product-card.component";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `
    @defer (on viewport) {
      <div class="catalogue-shell">
        <!-- Filter bar -->
        <aside class="filter-panel card">
          <div class="filter-section">
            <p class="filter-heading">Categories</p>
            <div class="chip-group">
              <button
                *ngFor="let cat of store.categories()"
                class="chip"
                [class.active]="isCategorySelected(cat)"
                (click)="toggleCategory(cat)"
                type="button"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <div class="filter-section">
            <p class="filter-heading">
              Price up to
              <strong>{{
                store.catalogueFilters().maxPrice
                  | currency: "USD" : "symbol" : "1.0-0"
              }}</strong>
            </p>
            <input
              type="range"
              class="price-slider"
              [min]="store.priceFloor()"
              [max]="store.priceCeiling()"
              [ngModel]="store.catalogueFilters().maxPrice"
              (ngModelChange)="onPriceChange(+$event)"
            />
            <div class="slider-labels">
              <span>{{
                store.priceFloor() | currency: "USD" : "symbol" : "1.0-0"
              }}</span>
              <span>{{
                store.priceCeiling() | currency: "USD" : "symbol" : "1.0-0"
              }}</span>
            </div>
          </div>

          <div class="filter-section">
            <label class="toggle-row">
              <span class="filter-heading" style="margin:0;"
                >In stock only</span
              >
              <button
                class="toggle-btn"
                [class.on]="store.catalogueFilters().inStock"
                (click)="
                  store.setCatalogueFilter(
                    'inStock',
                    !store.catalogueFilters().inStock
                  )
                "
                type="button"
                role="switch"
                [attr.aria-checked]="store.catalogueFilters().inStock"
              >
                <span class="toggle-thumb"></span>
              </button>
            </label>
          </div>

          <button
            class="btn ghost"
            style="width:100%;margin-top:4px;"
            type="button"
            (click)="store.resetCatalogueFilters()"
          >
            Reset filters
          </button>
        </aside>

        <!-- Product grid — single computed call via ng-container -->
        <section class="product-grid">
          <ng-container *ngIf="store.catalogueProducts() as products">
            <p class="results-count">
              {{ products.length }} product{{
                products.length === 1 ? "" : "s"
              }}
            </p>

            <div class="grid three">
              <app-product-card
                *ngFor="
                  let product of products;
                  trackBy: trackById;
                  let i = index
                "
                [product]="product"
                [first]="i === 0"
              />
            </div>

            <div class="empty-state" *ngIf="!products.length">
              <p>No products match your filters.</p>
              <button
                class="btn primary"
                type="button"
                (click)="store.resetCatalogueFilters()"
              >
                Clear filters
              </button>
            </div>
          </ng-container>
        </section>
      </div>
    } @placeholder (minimum 100ms) {
      <div class="catalogue-shell" style="min-height:600px;">
        <div class="filter-panel card" style="height:320px;">
          <div class="skeleton" style="height:200px;"></div>
        </div>
        <div class="grid three">
          <div
            class="card"
            *ngFor="let i of [1, 2, 3, 4, 5, 6]"
            style="height:320px;"
          >
            <div class="skeleton" style="height:180px;"></div>
            <div
              class="skeleton"
              style="height:24px;margin-top:12px;width:70%;"
            ></div>
            <div class="skeleton" style="height:16px;margin-top:8px;"></div>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .catalogue-shell {
      display: grid;
      grid-template-columns: 240px 1fr;
      gap: 24px;
      align-items: start;
    }
    @media (max-width: 768px) {
      .catalogue-shell {
        grid-template-columns: 1fr;
      }
    }

    .filter-panel {
      position: sticky;
      top: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      contain: layout style;
    }

    .filter-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .filter-heading {
      margin: 0;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--text-muted);
    }

    .chip-group {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip {
      padding: 4px 12px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: transparent;
      font-size: 0.78rem;
      cursor: pointer;
      transition:
        background 0.15s,
        color 0.15s,
        border-color 0.15s;
      color: var(--text-muted);
    }
    .chip.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }

    .price-slider {
      width: 100%;
      accent-color: var(--primary);
      cursor: pointer;
    }
    .slider-labels {
      display: flex;
      justify-content: space-between;
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
    }
    .toggle-btn {
      width: 40px;
      height: 22px;
      border-radius: 999px;
      border: none;
      background: var(--border);
      position: relative;
      cursor: pointer;
      transition: background 0.2s;
      padding: 0;
    }
    .toggle-btn.on {
      background: var(--primary);
    }
    .toggle-thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.2s;
      display: block;
    }
    .toggle-btn.on .toggle-thumb {
      transform: translateX(18px);
    }

    .product-grid {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .results-count {
      margin: 0;
      font-size: 0.82rem;
      color: var(--text-muted);
    }

    .empty-state {
      text-align: center;
      padding: 48px 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      color: var(--text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueComponent implements OnInit {
  readonly store = inject(ProductStore);
  readonly performance = inject(PerformanceService);

  private _priceRaf = 0;

  ngOnInit(): void {
    this.store.load();
    this.performance.observeCatalogueVitals();
  }

  onPriceChange(value: number): void {
    cancelAnimationFrame(this._priceRaf);
    this._priceRaf = requestAnimationFrame(() =>
      this.store.setCatalogueFilter("maxPrice", value),
    );
  }

  isCategorySelected(cat: string): boolean {
    return this.store.catalogueFilters().categories.includes(cat);
  }

  toggleCategory(cat: string): void {
    const current = this.store.catalogueFilters().categories;
    const updated = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    this.store.setCatalogueFilter("categories", updated);
  }

  trackById = (_: number, p: { id: number }) => p.id;
}
