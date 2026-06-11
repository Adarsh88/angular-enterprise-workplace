import { Pipe, PipeTransform } from "@angular/core";
import { CartItem } from "@core/stores/cart.store";

export interface CartTotals {
  subtotal: number;
  tax: number;
  grand: number;
}

// Pure pipe — Angular only re-runs when the items array reference or taxRate
// changes, which is exactly when CartStore.items() produces a new array ref.
@Pipe({ name: "cartTotals", standalone: true, pure: true })
export class CartTotalsPipe implements PipeTransform {
  transform(items: CartItem[], taxRate = 0.08): CartTotals {
    const subtotal = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const tax = subtotal * taxRate;
    const grand = subtotal + tax;
    return { subtotal, tax, grand };
  }
}
