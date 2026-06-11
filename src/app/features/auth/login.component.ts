import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "../../core/auth/auth.service";

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-shell">
      <div class="card" style="max-width:420px;margin:40px auto;">
        <h1>Login</h1>
        <p>Use admin or user credentials from assets/users.json.</p>
        <form
          [formGroup]="form"
          (ngSubmit)="submit()"
          style="display:grid;gap:12px;margin-top:16px;"
        >
          <label>Email <input class="input" formControlName="email" /></label>
          <small
            *ngIf="form.controls.email.touched && form.controls.email.invalid"
            style="color:var(--danger);"
            >Valid email is required.</small
          >
          <label
            >Password
            <input class="input" type="password" formControlName="password"
          /></label>
          <small
            *ngIf="
              form.controls.password.touched && form.controls.password.invalid
            "
            style="color:var(--danger);"
            >Password is required.</small
          >
          <div *ngIf="auth.loading()" class="grid" style="gap:8px;">
            <div class="skeleton" style="height:44px;"></div>
            <div class="skeleton" style="height:16px;width:60%;"></div>
          </div>
          <p *ngIf="auth.error()" style="color:var(--danger);">
            {{ auth.error() }}
          </p>
          <button
            class="btn primary"
            [disabled]="form.invalid || auth.loading()"
          >
            Login
          </button>
        </form>
      </div>
    </section>
  `,
  // OnPush improves performance here because the login screen is mostly static UI;
  // Angular only re-checks it when form events fire, signal values change, or input references change,
  // which reduces unnecessary change-detection work during app-wide updates.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);
  readonly form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    password: ["", [Validators.required]],
  });
  async submit(): Promise<void> {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const buffer = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(raw.password),
    );
    const passwordHash = Array.from(new Uint8Array(buffer))
      .map((item) => item.toString(16).padStart(2, "0"))
      .join("");
    const ok = await this.auth.login(raw.email, passwordHash);
    if (!ok) return;
    const returnUrl = this.route.snapshot.queryParamMap.get("returnUrl");
    this.router.navigateByUrl(
      returnUrl || (this.auth.role() === "admin" ? "/admin/products" : "/shop"),
    );
  }
}
