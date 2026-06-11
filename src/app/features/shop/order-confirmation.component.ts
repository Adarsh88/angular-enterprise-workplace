import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="card">
      <h1>Order Confirmed</h1>
      <p>Your order #{{ route.snapshot.paramMap.get('id') }} has been placed.</p>
      <a class="btn primary" routerLink="/shop">Continue Shopping</a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderConfirmationComponent { readonly route = inject(ActivatedRoute); }
