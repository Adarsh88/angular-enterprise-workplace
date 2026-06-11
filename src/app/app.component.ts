import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { CartStore } from './core/stores/cart.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <header class="card" style="margin:16px;display:flex;justify-content:space-between;align-items:center;gap:16px;">
      <nav style="display:flex;gap:12px;align-items:center;">
        <a routerLink="/shop">Shop</a>
        <a routerLink="/admin" *ngIf="auth.role() === 'admin'">Admin</a>
      </nav>
      <div style="display:flex;gap:12px;align-items:center;">
        <a routerLink="/shop/checkout/step/1">Cart ({{ cart.itemCount() }})</a>
        <span *ngIf="auth.currentUser() as user">{{ user.name }} · {{ user.role }}</span>
        <button class="btn ghost" *ngIf="auth.isAuthenticated()" (click)="logout()">Logout</button>
        <a class="btn primary" *ngIf="!auth.isAuthenticated()" routerLink="/login">Login</a>
      </div>
    </header>
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartStore);
  readonly router = inject(Router);
  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
