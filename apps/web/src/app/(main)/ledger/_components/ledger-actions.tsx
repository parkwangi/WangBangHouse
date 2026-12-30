'use client';

import { createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';

import type { HouseholdLedgerApi } from '@repo/api/household/ledger';

import { householdLedgerApi } from '~/api/client/ledger';

export const LedgerActions = createContext<{
  api: HouseholdLedgerApi;
  refresh: () => void;
} | null>(null);
export function useLedgerActions() {
  const router = useRouter();
  return (
    useContext(LedgerActions) ?? {
      api: householdLedgerApi,
      refresh: () => {
        router.refresh();
      },
    }
  );
}
