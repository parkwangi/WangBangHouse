import 'server-only';

import type {
  CreateLedgerEntryInput,
  UpdateLedgerEntryInput,
} from '@repo/validator/household/ledger';
import {
  createHouseholdLedgerEntry,
  deleteHouseholdLedgerEntry,
  getHouseholdLedgerPageData,
  updateHouseholdLedgerEntry,
} from '@repo/repositories/household/ledger';

export function getLedgerPageData(month: string) {
  return getHouseholdLedgerPageData(month);
}

export function createLedgerEntry(input: CreateLedgerEntryInput) {
  return createHouseholdLedgerEntry(input);
}

export function updateLedgerEntry(input: UpdateLedgerEntryInput) {
  return updateHouseholdLedgerEntry(input);
}

export function deleteLedgerEntry(id: string) {
  return deleteHouseholdLedgerEntry(id);
}
