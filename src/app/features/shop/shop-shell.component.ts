import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterOutlet],
  template: `<section class="page-shell"><router-outlet /></section>`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShopShellComponent {}
