import type { KyInstance } from 'ky';
import ky from 'ky';

import type {
  CreateLedgerEntryInput,
  UpdateLedgerEntryInput,
} from '@repo/validator/household/ledger';
import {
  createLedgerEntrySchema,
  deleteLedgerEntrySchema,
  ledgerMonthSchema,
  updateLedgerEntrySchema,
} from '@repo/validator/household/ledger';

import type { ApiActionResult } from '../../common/action-result';
import type { LedgerEntry } from './types';
import { householdLedgerPageDataSchema } from './schema';

export class HouseholdLedgerApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getPageData(month: string) {
    const parsedMonth = ledgerMonthSchema.parse(month);
    const result = await this.client
      .get('/api/ledger', { searchParams: { month: parsedMonth } })
      .json();

    return householdLedgerPageDataSchema.parse(result);
  }

  createEntry(input: CreateLedgerEntryInput) {
    const payload = createLedgerEntrySchema.parse(input);

    return this.client
      .post('/api/ledger', { json: payload })
      .json<ApiActionResult<LedgerEntry>>();
  }

  updateEntry(input: UpdateLedgerEntryInput) {
    const payload = updateLedgerEntrySchema.parse(input);

    return this.client
      .put('/api/ledger', { json: payload })
      .json<ApiActionResult<LedgerEntry>>();
  }

  deleteEntry(id: string) {
    const payload = deleteLedgerEntrySchema.parse({ id });

    return this.client
      .delete('/api/ledger', { json: payload })
      .json<ApiActionResult>();
  }
}
