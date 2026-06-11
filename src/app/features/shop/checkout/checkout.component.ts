import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { CartStore } from "../../../core/stores/cart.store";
import { CartTotalsPipe } from "@core/pipes/cart-totals.pipe";
import { CardNumberInputComponent } from "./cart-number-input.component";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

const TAX_RATE = 0.08; // configurable — change here to adjust all totals

interface FieldSchema {
  key: string; // was: name
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select" | "checkbox";
  validators?: Array<
    string | { minLength?: number; maxLength?: number; pattern?: string }
  >;
  options?: string[];
  visibleWhen?: { field: string; equals: unknown }; // was: value
}

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CartTotalsPipe,
    CardNumberInputComponent,
  ],
  template: `
    <!-- Step indicator -->
    <div class="step-track">
      <div
        *ngFor="let s of [1, 2, 3]; let i = index"
        class="step-pip"
        [class.done]="step() > s"
        [class.active]="step() === s"
      >
        <span class="pip-num">{{ step() > s ? "✓" : s }}</span>
        <span class="pip-label">{{ ["Cart", "Delivery", "Payment"][i] }}</span>
      </div>
    </div>

    <!-- ── Step 1: Cart Review ─────────────────────────────── -->
    <div class="card checkout-card" *ngIf="step() === 1">
      <h2 class="step-title">Cart Review</h2>

      <div class="cart-lines">
        <div class="cart-line" *ngFor="let item of cart.items()">
          <img
            [src]="item.product.thumbnail"
            [alt]="item.product.title"
            class="line-thumb"
          />
          <div class="line-info">
            <p class="line-name">{{ item.product.title }}</p>
            <p class="line-cat">{{ item.product.category }}</p>
          </div>
          <div class="line-qty">
            <button
              class="qty-btn"
              type="button"
              (click)="cart.updateQuantity(item.product.id, item.quantity - 1)"
            >
              −
            </button>
            <span class="qty-val">{{ item.quantity }}</span>
            <button
              class="qty-btn"
              type="button"
              (click)="cart.updateQuantity(item.product.id, item.quantity + 1)"
            >
              +
            </button>
          </div>
          <p class="line-price">
            {{ item.product.price * item.quantity | currency: "USD" }}
          </p>
          <button
            class="remove-btn"
            type="button"
            (click)="cart.updateQuantity(item.product.id, 0)"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- Totals via pure pipe -->
      <ng-container *ngIf="cart.items() | cartTotals: TAX_RATE as totals">
        <div class="totals-block">
          <div class="totals-row">
            <span>Subtotal</span
            ><span>{{ totals.subtotal | currency: "USD" }}</span>
          </div>
          <div class="totals-row">
            <span>Tax ({{ TAX_RATE * 100 }}%)</span
            ><span>{{ totals.tax | currency: "USD" }}</span>
          </div>
          <div class="totals-row grand">
            <span>Grand Total</span
            ><span>{{ totals.grand | currency: "USD" }}</span>
          </div>
        </div>
      </ng-container>

      <div class="step-actions">
        <a class="btn ghost" routerLink="/shop">Continue shopping</a>
        <a class="btn primary" routerLink="/shop/checkout/step/2">Continue</a>
      </div>
    </div>

    <!-- ── Step 2: Delivery Details ───────────────────────── -->
    <div class="card checkout-card" *ngIf="step() === 2">
      <h2 class="step-title">Delivery Details</h2>

      <div *ngIf="loadingSchema()" class="skeleton" style="height:300px;"></div>

      <form
        *ngIf="!loadingSchema() && deliveryForm"
        [formGroup]="deliveryForm"
        autocomplete="on"
      >
        <div class="form-fields">
          <ng-container *ngFor="let field of schema()">
            <div class="form-field" *ngIf="isVisible(field, deliveryForm)">
              <label class="field-label" [for]="field.key">
                {{ field.label }}
                <span
                  class="required"
                  *ngIf="field.validators?.includes('required')"
                  >*</span
                >
              </label>

              <!-- textarea -->
              <textarea
                *ngIf="field.type === 'textarea'"
                class="input"
                [id]="field.key"
                [formControlName]="field.key"
                [placeholder]="field.label"
                rows="3"
              ></textarea>

              <!-- select -->
              <select
                *ngIf="field.type === 'select'"
                class="select"
                [id]="field.key"
                [formControlName]="field.key"
              >
                <option value="">— Select —</option>
                <option *ngFor="let opt of field.options" [value]="opt">
                  {{ opt }}
                </option>
              </select>

              <!-- checkbox -->
              <label *ngIf="field.type === 'checkbox'" class="checkbox-row">
                <input type="checkbox" [formControlName]="field.key" />
                {{ field.label }}
              </label>

              <!-- text / email / tel -->
              <input
                *ngIf="
                  field.type !== 'textarea' &&
                  field.type !== 'select' &&
                  field.type !== 'checkbox'
                "
                class="input"
                [type]="field.type"
                [id]="field.key"
                [formControlName]="field.key"
                [placeholder]="field.label"
              />

              <p
                class="field-error"
                *ngIf="
                  deliveryForm.get(field.key)?.invalid &&
                  deliveryForm.get(field.key)?.touched
                "
              >
                {{ getFieldError(field) }}
              </p>
            </div>
          </ng-container>
        </div>
      </form>

      <div class="step-actions">
        <a class="btn ghost" routerLink="/shop/checkout/step/1">Back</a>
        <button
          class="btn primary"
          type="button"
          [disabled]="deliveryForm?.invalid"
          (click)="saveDeliveryAndContinue()"
        >
          Continue
        </button>
      </div>
    </div>

    <!-- ── Step 3: Payment ────────────────────────────────── -->
    <div class="card checkout-card" *ngIf="step() === 3">
      <h2 class="step-title">Payment</h2>

      <form [formGroup]="paymentForm" autocomplete="off">
        <div class="form-fields">
          <div class="form-field">
            <label class="field-label"
              >Card Number <span class="required">*</span></label
            >
            <app-card-number-input formControlName="cardNumber" />
            <p
              class="field-error"
              *ngIf="
                paymentForm.get('cardNumber')?.invalid &&
                paymentForm.get('cardNumber')?.touched
              "
            >
              Enter a valid card number.
            </p>
          </div>

          <div class="form-field">
            <label class="field-label" for="expiry"
              >Expiry <span class="required">*</span></label
            >
            <input
              class="input"
              id="expiry"
              type="text"
              formControlName="expiry"
              placeholder="MM / YY"
              maxlength="7"
            />
          </div>

          <div class="form-field">
            <label class="field-label" for="cvv"
              >CVV <span class="required">*</span></label
            >
            <input
              class="input"
              id="cvv"
              type="text"
              formControlName="cvv"
              placeholder="123"
              maxlength="4"
            />
          </div>

          <div class="form-field">
            <label class="field-label" for="nameOnCard"
              >Name on card <span class="required">*</span></label
            >
            <input
              class="input"
              id="nameOnCard"
              type="text"
              formControlName="nameOnCard"
              placeholder="As printed on card"
            />
          </div>

          <!-- Billing address toggle — uses visibleWhen mechanism -->
          <div class="form-field toggle-field">
            <label class="checkbox-row">
              <input type="checkbox" formControlName="sameAsDelivery" />
              Billing address same as delivery
            </label>
          </div>

          <!-- These fields use visibleWhen: sameAsDelivery === false -->
          <ng-container *ngIf="!paymentForm.get('sameAsDelivery')?.value">
            <div class="form-field">
              <label class="field-label" for="billingLine1"
                >Billing address line 1 <span class="required">*</span></label
              >
              <input
                class="input"
                id="billingLine1"
                type="text"
                formControlName="billingLine1"
              />
            </div>
            <div class="form-field">
              <label class="field-label" for="billingCity"
                >City <span class="required">*</span></label
              >
              <input
                class="input"
                id="billingCity"
                type="text"
                formControlName="billingCity"
              />
            </div>
            <div class="form-field">
              <label class="field-label" for="billingPostcode"
                >Postcode <span class="required">*</span></label
              >
              <input
                class="input"
                id="billingPostcode"
                type="text"
                formControlName="billingPostcode"
              />
            </div>
          </ng-container>
        </div>
      </form>

      <p class="optimistic-msg" *ngIf="optimistic()">
        🎉 Order placed! Confirming with server…
      </p>
      <p class="error-msg" *ngIf="submitError()">
        Something went wrong. Your order was not placed. Please try again.
      </p>

      <div class="step-actions">
        <a class="btn ghost" routerLink="/shop/checkout/step/2">Back</a>
        <button
          class="btn primary"
          type="button"
          [disabled]="paymentForm.invalid || optimistic()"
          (click)="submit()"
        >
          Place Order
        </button>
      </div>
    </div>
  `,
  styles: `
    /* Step track */
    .step-track {
      display: flex;
      gap: 0;
      justify-content: center;
      margin-bottom: 28px;
    }
    .step-pip {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      flex: 1;
      position: relative;
    }
    .step-pip:not(:last-child)::after {
      content: "";
      position: absolute;
      top: 14px;
      left: calc(50% + 14px);
      width: calc(100% - 28px);
      height: 2px;
      background: var(--border);
    }
    .step-pip.done::after {
      background: var(--primary);
    }
    .pip-num {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--border);
      color: var(--text-muted);
      display: grid;
      place-items: center;
      font-size: 0.8rem;
      font-weight: 700;
      transition:
        background 0.2s,
        color 0.2s;
    }
    .step-pip.active .pip-num {
      background: var(--primary);
      color: #fff;
    }
    .step-pip.done .pip-num {
      background: #10b981;
      color: #fff;
    }
    .pip-label {
      font-size: 0.7rem;
      color: var(--text-muted);
    }

    /* Card */
    .checkout-card {
      max-width: 680px;
      margin: 0 auto;
    }
    .step-title {
      margin: 0 0 20px;
      font-size: 1.25rem;
      font-weight: 700;
    }

    /* Cart lines */
    .cart-lines {
      display: flex;
      flex-direction: column;
      gap: 0;
    }
    .cart-line {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--border);
    }
    .line-thumb {
      width: 56px;
      height: 56px;
      object-fit: cover;
      border-radius: 8px;
      flex-shrink: 0;
    }
    .line-info {
      flex: 1;
      min-width: 0;
    }
    .line-name {
      margin: 0;
      font-weight: 600;
      font-size: 0.9rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .line-cat {
      margin: 0;
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .line-price {
      margin: 0;
      font-weight: 700;
      white-space: nowrap;
    }
    .line-qty {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .qty-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid var(--border);
      background: transparent;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
      display: grid;
      place-items: center;
    }
    .qty-val {
      min-width: 20px;
      text-align: center;
      font-weight: 600;
    }
    .remove-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.9rem;
      padding: 4px 6px;
      border-radius: 4px;
    }
    .remove-btn:hover {
      color: #ef4444;
    }

    /* Totals */
    .totals-block {
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
    }
    .totals-row.grand {
      border-top: 2px solid var(--border);
      padding-top: 8px;
      margin-top: 4px;
      font-size: 1.05rem;
      font-weight: 700;
    }

    /* Form */
    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .field-label {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .required {
      color: #ef4444;
      margin-left: 2px;
    }
    .field-error {
      margin: 0;
      font-size: 0.75rem;
      color: #ef4444;
    }
    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .toggle-field {
      padding: 12px 0;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }

    /* Step actions */
    .step-actions {
      display: flex;
      justify-content: space-between;
      margin-top: 28px;
    }

    /* Feedback */
    .optimistic-msg {
      color: #10b981;
      font-weight: 600;
      margin: 12px 0 0;
    }
    .error-msg {
      color: #ef4444;
      font-weight: 600;
      margin: 12px 0 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent implements OnInit {
  readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  readonly cart = inject(CartStore);
  readonly http = inject(HttpClient);
  readonly fb = inject(FormBuilder);
  readonly destroyRef = inject(DestroyRef);

  readonly TAX_RATE = TAX_RATE;

  readonly step = signal(1);
  readonly schema = signal<FieldSchema[]>([]);
  readonly loadingSchema = signal(true);
  readonly optimistic = signal(false);
  readonly submitError = signal(false);

  deliveryForm!: FormGroup;
  paymentForm!: FormGroup;

  ngOnInit(): void {
    // Subscribe to live param changes — fires on every /step/1 → /step/2 navigation
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.step.set(Number(params.get("step")));
      });

    this.buildPaymentForm();
    this.loadSchema();

    // Empty cart check after step is set
    if (this.step() === 1 && this.cart.items().length === 0) {
      this.router.navigate(["/shop"]);
    }
  }

  private buildPaymentForm(): void {
    this.paymentForm = this.fb.group({
      cardNumber: ["", Validators.required],
      expiry: ["", Validators.required],
      cvv: ["", [Validators.required, Validators.minLength(3)]],
      nameOnCard: ["", Validators.required],
      sameAsDelivery: [true],
      billingLine1: [""],
      billingCity: [""],
      billingPostcode: [""],
    });
  }

  private loadSchema(): void {
    this.http
      .get<{ fields: FieldSchema[] }>("/assets/checkout-form.json")
      .subscribe({
        next: (response) => {
          this.schema.set(response.fields); // ← unwrap .fields, not the whole object
          this.deliveryForm = this.buildDeliveryForm(response.fields);
          this.loadingSchema.set(false);
        },
        error: () => this.loadingSchema.set(false),
      });
  }

  getFieldError(field: FieldSchema): string {
    const control = this.deliveryForm.get(field.key);
    if (!control?.errors) return "";
    if (control.errors["required"]) return `${field.label} is required.`;
    if (control.errors["minlength"]) {
      const min = control.errors["minlength"].requiredLength;
      return `${field.label} must be at least ${min} characters.`;
    }
    if (control.errors["email"]) return "Enter a valid email address.";
    if (control.errors["pattern"]) return `${field.label} format is invalid.`;
    return `${field.label} is invalid.`;
  }

  private buildDeliveryForm(schema: FieldSchema[]): FormGroup {
    const controls: Record<string, unknown> = {};

    for (const field of schema) {
      const validators = (field.validators ?? []).map((v) => {
        if (typeof v === "string") {
          if (v === "required") return Validators.required;
          if (v === "email") return Validators.email;
          return Validators.nullValidator;
        }
        // Object validators
        if (v.minLength) return Validators.minLength(v.minLength);
        if (v.maxLength) return Validators.maxLength(v.maxLength);
        if (v.pattern) return Validators.pattern(v.pattern);
        return Validators.nullValidator;
      });

      controls[field.key] = [
        // was: field.name
        field.type === "checkbox" ? false : "",
        validators,
      ];
    }

    return this.fb.group(controls);
  }

  isVisible(field: FieldSchema, form: FormGroup): boolean {
    if (!field.visibleWhen) return true;
    return (
      form.get(field.visibleWhen.field)?.value === field.visibleWhen.equals
    ); // was: .value
  }

  saveDeliveryAndContinue(): void {
    if (this.deliveryForm.invalid) {
      this.deliveryForm.markAllAsTouched();
      return;
    }
    this.router.navigate(["/shop/checkout/step/3"]);
  }

  submit(): void {
    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    // Optimistic success state — show immediately
    const orderId = Math.floor(Math.random() * 100000);
    this.optimistic.set(true);
    this.submitError.set(false);

    this.http
      .post("/api/orders", {
        items: this.cart.items(),
        delivery: this.deliveryForm?.value ?? {},
        payment: {
          last4: (this.paymentForm.value.cardNumber as string).slice(-4),
        },
      })
      .subscribe({
        next: () => {
          this.cart.clear();
          this.router.navigate(["/shop/order-confirmation", orderId]);
        },
        error: () => {
          // Roll back optimistic state
          this.optimistic.set(false);
          this.submitError.set(true);
        },
      });
  }
}
