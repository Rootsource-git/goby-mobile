import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Marque Goby : un immeuble stylisé dans une goutte. */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#fff" />
      <path d="M20 48V24l12-8 12 8v24" fill="none" stroke="#0d554e" stroke-width="4.5" stroke-linejoin="round" />
      <path d="M28 48V37h8v11" fill="#34c48f" />
      <circle cx="32" cy="27" r="3.2" fill="#17786b" />
    </svg>
  `,
  styles: ':host { display: block; } svg { width: 100%; height: 100%; display: block; }',
})
export class LogoComponent {}
