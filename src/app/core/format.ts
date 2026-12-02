import { Pipe, type PipeTransform, inject } from '@angular/core';
import { LanguageService } from './language.service';

import { formatMad } from './money';

export { formatMad };

@Pipe({ name: 'mad' })
export class MadPipe implements PipeTransform {
  transform(cents: number | null | undefined, decimals: 'auto' | 0 | 2 = 'auto'): string {
    return cents === null || cents === undefined ? '—' : formatMad(cents, decimals);
  }
}

type DateStyle = 'day' | 'long' | 'month' | 'monthShort';
const OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  day: { day: 'numeric', month: 'short' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  month: { month: 'long', year: 'numeric' },
  monthShort: { month: 'short' },
};

/** Date « AAAA-MM-JJ », « AAAA-MM » ou ISO, dans la langue de l'application. Impur : suit le changement de langue. */
@Pipe({ name: 'gdate', pure: false })
export class GDatePipe implements PipeTransform {
  private readonly lang = inject(LanguageService);

  transform(value: string | null | undefined, style: DateStyle = 'day'): string {
    if (!value) return '';
    const iso = value.length === 7 ? `${value}-01` : value;
    const d = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
    return new Intl.DateTimeFormat(this.lang.locale(), { ...OPTIONS[style], timeZone: 'UTC' }).format(d);
  }
}
