import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <section class="page-shell">
      <div class="toolbar">
        <a routerLink="/admin/products">Products</a>
        <a routerLink="/admin/orders">Orders</a>
        <a routerLink="/admin/analytics">Analytics</a>
      </div>
      <router-outlet />
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminShellComponent {}
