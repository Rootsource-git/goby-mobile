import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastService } from './ui/toast.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <router-outlet />
    @if (toast.message(); as msg) {
      <div class="toast" role="status">{{ msg }}</div>
    }
  `,
})
export class App {
  protected readonly toast = inject(ToastService);
}
