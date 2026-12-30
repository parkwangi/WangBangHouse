import type { KyInstance } from 'ky';
import ky from 'ky';

import type {
  CreateLedgerEntryInput,
  LedgerAccess,
  LedgerOptionChange,
  PrivateOwner,
  UpdateLedgerEntryInput,
} from '@repo/validator/household/ledger';
import {
  createLedgerEntrySchema,
  deleteLedgerEntrySchema,
  ledgerMonthSchema,
  ledgerOptionChangeSchema,
  updateLedgerEntrySchema,
} from '@repo/validator/household/ledger';

import type { ApiActionResult } from '../../common/action-result';
import type { LedgerCategoryOptions, LedgerEntry } from './types';
import { householdLedgerPageDataSchema, ledgerSessionSchema } from './schema';

export class HouseholdLedgerApi {
  private client: KyInstance;

  private readonly url: string;
  constructor(options?: { client?: KyInstance; owner?: PrivateOwner }) {
    this.url = options?.owner ? `/api/ledger/${options.owner}` : '/api/ledger';
    this.client = options?.client ?? ky;
  }

  async access(input: LedgerAccess) {
    const result = await this.client.patch(this.url, { json: input, retry: 0 });
    if (input.action === 'lock' || input.action === 'touch') return null;
    return ledgerSessionSchema.parse(await result.json());
  }

  async getPageData(month: string) {
    const parsedMonth = ledgerMonthSchema.parse(month);
    const result = await this.client
      .get(this.url, { searchParams: { month: parsedMonth } })
      .json();

    return householdLedgerPageDataSchema.parse(result);
  }

  changeOption(input: LedgerOptionChange) {
    return this.client
      .patch(this.url, {
        json: ledgerOptionChangeSchema.parse(input),
        retry: 0,
      })
      .json<ApiActionResult<LedgerCategoryOptions>>();
  }

  createEntry(input: CreateLedgerEntryInput) {
    const payload = createLedgerEntrySchema.parse(input);

    return this.client
      .post(this.url, { json: payload })
      .json<ApiActionResult<LedgerEntry>>();
  }

  updateEntry(input: UpdateLedgerEntryInput) {
    const payload = updateLedgerEntrySchema.parse(input);

    return this.client
      .put(this.url, { json: payload })
      .json<ApiActionResult<LedgerEntry>>();
  }

  deleteEntry(id: string) {
    const payload = deleteLedgerEntrySchema.parse({ id });

    return this.client
      .delete(this.url, { json: payload })
      .json<ApiActionResult>();
  }
}
