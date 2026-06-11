import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ProductStore } from "../../../core/stores/product.store";
import { Product } from "../../../core/models/product.model";
import { ProductFormComponent } from "./product-form.component";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ProductFormComponent],
  template: `
    <div class="card">
      <div
        class="toolbar"
        style="justify-content:space-between;align-items:center;"
      >
        <h2 style="margin:0;">Product Management</h2>
        <button class="btn primary" type="button" (click)="openCreate()">
          Add Product
        </button>
      </div>

      <div class="toolbar">
        <input
          class="input"
          style="max-width:240px;"
          [ngModel]="store.query().search"
          (ngModelChange)="store.updateSearch($event)"
          placeholder="Search products"
        />

        <select
          class="select"
          style="max-width:220px;"
          [ngModel]="store.query().category"
          (ngModelChange)="store.updateCategory($event)"
        >
          <option value="">All categories</option>
          <option
            *ngFor="let category of store.categories()"
            [value]="category"
          >
            {{ category }}
          </option>
        </select>

        <select
          class="select"
          style="max-width:200px;"
          [ngModel]="store.query().sort"
          (ngModelChange)="store.updateSort($event)"
        >
          <option value="title">Sort by name</option>
          <option value="price">Sort by price</option>
        </select>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th style="width:220px;">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            *ngFor="let product of store.filteredProducts(); trackBy: trackById"
          >
            <td>{{ product.title }}</td>
            <td>{{ product.category }}</td>
            <td>{{ product.price | currency: "USD" }}</td>

            <td style="display:flex;gap:8px;">
              <button
                class="btn ghost"
                type="button"
                (click)="openEdit(product)"
              >
                Edit
              </button>
              <button
                class="btn ghost"
                type="button"
                (click)="openDelete(product)"
              >
                Delete
              </button>
            </td>
            <td>
              <span [class]="stockBadgeClass(product.stock)">
                {{ product.stock }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="modal-backdrop" *ngIf="isFormOpen()" (click)="closeForm()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <product-form
          [product]="selectedProduct()"
          (saved)="handleSaved()"
          (cancelled)="closeForm()"
        />
      </div>
    </div>

    <div class="modal-backdrop" *ngIf="isDeleteOpen()" (click)="closeDelete()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <h3 style="margin-top:0;">Delete Product</h3>
        <p>
          Are you sure you want to delete
          <strong>{{ productPendingDelete()?.title }}</strong
          >?
        </p>

        <div
          style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;"
        >
          <button class="btn ghost" type="button" (click)="closeDelete()">
            Cancel
          </button>
          <button class="btn primary" type="button" (click)="confirmDelete()">
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: grid;
      place-items: center;
      padding: 24px;
      z-index: 1000;
    }

    .modal-panel {
      width: min(100%, 560px);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.18);
    }
  `,
  // OnPush improves performance because this admin screen only re-checks when
  // dialog signals, query state, or product data change, avoiding unnecessary
  // work during unrelated app updates.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminProductsComponent implements OnInit {
  readonly store = inject(ProductStore);

  readonly isFormOpen = signal(false);
  readonly isDeleteOpen = signal(false);
  readonly selectedProduct = signal<Product | null>(null);
  readonly productPendingDelete = signal<Product | null>(null);

  ngOnInit(): void {
    this.store.load();
  }

  openCreate(): void {
    this.selectedProduct.set(null);
    this.isFormOpen.set(true);
  }

  openEdit(product: Product): void {
    this.selectedProduct.set(product);
    this.isFormOpen.set(true);
  }

  stockBadgeClass(stock: number): string {
    if (stock === 0) return "badge badge--out";
    if (stock <= 5) return "badge badge--low";
    return "badge badge--ok";
  }

  closeForm(): void {
    this.selectedProduct.set(null);
    this.isFormOpen.set(false);
  }

  handleSaved(): void {
    this.closeForm();
  }

  openDelete(product: Product): void {
    this.productPendingDelete.set(product);
    this.isDeleteOpen.set(true);
  }

  closeDelete(): void {
    this.productPendingDelete.set(null);
    this.isDeleteOpen.set(false);
  }

  confirmDelete(): void {
    const product = this.productPendingDelete();
    if (!product) return;

    this.store.removeOptimistic(product.id);
    this.closeDelete();
  }

  trackById = (_: number, product: Product) => product.id;
}
