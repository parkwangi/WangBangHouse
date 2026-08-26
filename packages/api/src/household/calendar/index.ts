import type { KyInstance } from 'ky';
import ky from 'ky';

import type {
  CreateHouseholdScheduleItemInput,
  UpdateHouseholdScheduleItemInput,
} from '@repo/validator/household/calendar';
import {
  createHouseholdScheduleItemSchema,
  deleteHouseholdScheduleItemSchema,
  householdCalendarMonthSchema,
  updateHouseholdScheduleItemSchema,
} from '@repo/validator/household/calendar';

import type { ApiActionResult } from '../../common/action-result';
import type { HouseholdScheduleItem } from './types';
import { householdCalendarPageDataSchema } from './schema';

export class HouseholdCalendarApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getPageData(month: string) {
    const parsedMonth = householdCalendarMonthSchema.parse(month);
    const result = await this.client
      .get('/api/calendar', { searchParams: { month: parsedMonth } })
      .json();
    return householdCalendarPageDataSchema.parse(result);
  }

  createItem(input: CreateHouseholdScheduleItemInput) {
    return this.client
      .post('/api/calendar', {
        json: createHouseholdScheduleItemSchema.parse(input),
      })
      .json<ApiActionResult<HouseholdScheduleItem>>();
  }

  updateItem(input: UpdateHouseholdScheduleItemInput) {
    return this.client
      .put('/api/calendar', {
        json: updateHouseholdScheduleItemSchema.parse(input),
      })
      .json<ApiActionResult<HouseholdScheduleItem>>();
  }

  deleteItem(id: string) {
    return this.client
      .delete('/api/calendar', {
        json: deleteHouseholdScheduleItemSchema.parse({ id }),
      })
      .json<ApiActionResult>();
  }
}
