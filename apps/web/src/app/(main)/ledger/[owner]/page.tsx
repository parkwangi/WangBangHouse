import { notFound } from 'next/navigation';

import { privateOwnerSchema } from '@repo/validator/household/ledger';

import { getBudget } from '~/application/household/budget';
import { hasPassword } from '~/application/household/private-ledger';
import { ledgerMonth } from '~/lib/ledger';
import { PrivateLedger } from '../_components/private-ledger';

export const dynamic = 'force-dynamic';
export default async function PrivatePage({
  params,
  searchParams,
}: {
  params: Promise<{ owner: string }>;
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  const parsed = privateOwnerSchema.safeParse((await params).owner);
  if (!parsed.success) notFound();
  const owner = parsed.data;
  const [configured, limit] = await Promise.all([
    hasPassword(owner),
    getBudget()
      .then((budget) =>
        budget ? budget[owner === 'wang' ? 'self' : 'partner'].allowance : null,
      )
      .catch(() => undefined),
  ]);
  return (
    <PrivateLedger
      key={owner}
      owner={owner}
      initialMonth={ledgerMonth((await searchParams).month)}
      configured={configured}
      limit={limit}
    />
  );
}
