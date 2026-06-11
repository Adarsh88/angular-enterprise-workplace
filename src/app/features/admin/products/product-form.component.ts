import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  SimpleChanges,
  OnChanges,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Product } from "../../../core/models/product.model";
import {
  ProductStore,
  ProductFormValue,
} from "../../../core/stores/product.store";

@Component({
  selector: "product-form",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div
      style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;"
    >
      <h3 style="margin:0;">{{ product ? "Edit Product" : "Add Product" }}</h3>
      <button class="btn ghost" type="button" (click)="cancelled.emit()">
        Close
      </button>
    </div>

    <form
      [formGroup]="form"
      (ngSubmit)="submit()"
      style="display:grid;gap:12px;"
    >
      <label>
        Name
        <input class="input" formControlName="title" />
      </label>

      <label>
        Category
        <input class="input" formControlName="category" />
      </label>

      <label>
        Price
        <input class="input" type="number" formControlName="price" />
      </label>

      <label>
        Stock
        <input class="input" type="number" formControlName="stock" />
      </label>

      <div
        style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;"
      >
        <button class="btn ghost" type="button" (click)="cancelled.emit()">
          Cancel
        </button>
        <button class="btn primary" type="submit" [disabled]="form.invalid">
          {{ product ? "Update Product" : "Create Product" }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(ProductStore);

  @Input() product: Product | null = null;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  readonly form = this.fb.nonNullable.group({
    title: ["", [Validators.required]],
    category: ["", [Validators.required]],
    price: [0, [Validators.required, Validators.min(1)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes["product"]) return;

    if (!this.product) {
      this.form.reset({
        title: "",
        category: "",
        price: 0,
        stock: 0,
      });
      return;
    }

    this.form.reset({
      title: this.product.title,
      category: this.product.category,
      price: this.product.price,
      stock: this.product.stock,
    });
  }

  submit(): void {
    if (this.form.invalid) return;

    const raw: ProductFormValue = this.form.getRawValue();

    if (this.product) {
      this.store.updateProduct({
        ...this.product,
        ...raw,
      });
    } else {
      this.store.addProduct(raw);
    }

    this.saved.emit();
  }
}
