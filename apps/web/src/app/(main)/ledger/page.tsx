import { redirect } from 'next/navigation';

import { ledgerMonthSchema } from '@repo/validator/household/ledger';

export default async function LedgerRedirect({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  const month = ledgerMonthSchema.safeParse((await searchParams).month);
  redirect(
    month.success ? `/ledger/shared?month=${month.data}` : '/ledger/shared',
  );
}
