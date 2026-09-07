import { describe, expect, it } from 'vitest';

import { createBudgetItemSchema } from './index';

describe('Wedding Budget validators', () => {
  it('normalizes a Budget Item with an already-paid contract deposit', () => {
    expect(
      createBudgetItemSchema.parse({
        vendorName: ' 행복웨딩홀 ',
        category: '예식장',
        title: ' 본식 대관 ',
        contractedAmount: '9000000',
        paidAmount: '1000000',
        contractedOn: '',
        remainingDueOn: '',
        memo: '',
      }),
    ).toEqual({
      vendorName: '행복웨딩홀',
      category: '예식장',
      title: '본식 대관',
      contractedAmount: 9_000_000,
      paidAmount: 1_000_000,
      contractedOn: undefined,
      remainingDueOn: undefined,
      memo: undefined,
    });
  });

  it('accepts only a fixed category', () => {
    const result = createBudgetItemSchema.safeParse({
      category: '직접 입력한 카테고리',
      title: '본식 대관',
      contractedAmount: 9_000_000,
      paidAmount: 1_000_000,
    });

    expect(result.success).toBe(false);
  });

  it('rejects a paid amount greater than the contracted amount', () => {
    const result = createBudgetItemSchema.safeParse({
      category: '예식장',
      title: '본식 대관',
      contractedAmount: 1_000_000,
      paidAmount: 1_000_001,
    });

    expect(result.success).toBe(false);
  });
});
