import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  signal,
} from "@angular/core";
import {
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from "@angular/forms";
import { CommonModule } from "@angular/common";

function luhn(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

@Component({
  selector: "app-card-number-input",
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CardNumberInputComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => CardNumberInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="card-field">
      <input
        class="input"
        type="text"
        inputmode="numeric"
        placeholder="1234 5678 9012 3456"
        maxlength="19"
        [value]="display()"
        (input)="onInput($event)"
        (blur)="onTouched()"
        [class.invalid]="touched() && !valid()"
        [class.valid]="touched() && valid()"
      />
      <span class="card-icon">{{ cardIcon() }}</span>
      <span
        class="validity-hint"
        *ngIf="touched() && display().replace(' ', '').length > 0"
      >
        {{ valid() ? "✓ Valid card" : "Invalid card number" }}
      </span>
    </div>
  `,
  styles: `
    .card-field {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .card-icon {
      position: absolute;
      right: 12px;
      top: 10px;
      font-size: 1.2rem;
      pointer-events: none;
    }
    .input.valid {
      border-color: #10b981;
    }
    .input.invalid {
      border-color: #ef4444;
    }
    .validity-hint {
      font-size: 0.75rem;
    }
    .validity-hint:last-child:not(:only-child) {
      color: #10b981;
    }
    .input.invalid + .card-icon + .validity-hint {
      color: #ef4444;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardNumberInputComponent
  implements ControlValueAccessor, Validator
{
  readonly display = signal("");
  readonly valid = signal(false);
  readonly touched = signal(false);

  private raw = "";
  onChange = (_: string) => {};
  onTouched = () => {
    this.touched.set(true);
  };

  onInput(event: Event): void {
    const digits = (event.target as HTMLInputElement).value
      .replace(/\D/g, "")
      .slice(0, 16);
    const formatted = digits.match(/.{1,4}/g)?.join(" ") ?? "";
    this.raw = digits;
    this.display.set(formatted);
    this.valid.set(luhn(digits));
    this.onChange(digits);
  }

  cardIcon(): string {
    if (this.raw.startsWith("4")) return "💳"; // Visa
    if (/^5[1-5]/.test(this.raw)) return "💳"; // MC
    if (/^3[47]/.test(this.raw)) return "💳"; // Amex
    return "💳";
  }

  // ControlValueAccessor
  writeValue(value: string): void {
    const digits = (value ?? "").replace(/\D/g, "").slice(0, 16);
    this.raw = digits;
    this.display.set(digits.match(/.{1,4}/g)?.join(" ") ?? "");
    this.valid.set(luhn(digits));
  }
  registerOnChange(fn: (_: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // Validator
  validate(): ValidationErrors | null {
    return this.valid() ? null : { luhn: true };
  }
}
