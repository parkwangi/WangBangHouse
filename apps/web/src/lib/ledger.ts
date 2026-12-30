import { ledgerMonthSchema } from '@repo/validator/household/ledger';

export function ledgerMonth(value?: string | string[]) {
  const parsed = ledgerMonthSchema.safeParse(value);
  return parsed.success
    ? parsed.data
    : new Date().toLocaleDateString('sv-SE', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
      });
}
