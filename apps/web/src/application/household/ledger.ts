import 'server-only';

import type {
  CreateLedgerEntryInput,
  LedgerOptionChange,
  UpdateLedgerEntryInput,
} from '@repo/validator/household/ledger';
import {
  changeHouseholdLedgerOption,
  createHouseholdLedgerEntry,
  deleteHouseholdLedgerEntry,
  getHouseholdLedgerPageData,
  updateHouseholdLedgerEntry,
} from '@repo/repositories/household/ledger';

export function getLedgerPageData(month: string) {
  return getHouseholdLedgerPageData(month);
}

export function changeLedgerOption(input: LedgerOptionChange) {
  return changeHouseholdLedgerOption(input);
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
