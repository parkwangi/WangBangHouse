import { describe, expect, it } from 'vitest';

import { updateWeddingSettingsSchema } from './index';

const input = {
  weddingDate: '2028-02-29',
  venue: ' 행복웨딩홀 ',
  targetBudget: '30000000',
};

describe('Wedding Settings validation', () => {
  it('normalizes a leap date, venue and whole-won budget', () => {
    expect(updateWeddingSettingsSchema.parse(input)).toEqual({
      weddingDate: '2028-02-29',
      venue: '행복웨딩홀',
      targetBudget: 30_000_000,
    });
  });
  it('clears optional settings explicitly', () => {
    expect(
      updateWeddingSettingsSchema.parse({
        weddingDate: '',
        venue: '  ',
        targetBudget: '',
      }),
    ).toEqual({ weddingDate: null, venue: null, targetBudget: null });
  });
  it.each([0, -1, 1.5, true, '1.5', 'no', Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid budget %s',
    (targetBudget) => {
      expect(
        updateWeddingSettingsSchema.safeParse({ ...input, targetBudget })
          .success,
      ).toBe(false);
    },
  );
  it('rejects impossible dates and missing fields', () => {
    expect(
      updateWeddingSettingsSchema.safeParse({
        ...input,
        weddingDate: '2027-02-29',
      }).success,
    ).toBe(false);
    expect(
      updateWeddingSettingsSchema.safeParse({ venue: '예식장' }).success,
    ).toBe(false);
  });
});
