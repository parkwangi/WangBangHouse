import { describe, expect, it } from 'vitest';

import type { Budget } from '@repo/api/household/budget';

import { budgetTotals, budgetUsage, forecast, personalBalance } from './budget';

const budget: Budget = {
  income: 1000,
  self: { allowance: 200, lunch: 10, days: 10, transit: 50 },
  partner: { allowance: 100, lunch: 10, days: 12, transit: 10 },
  items: [
    { id: 'one', name: 'Food', amount: 100, partnerAmount: null },
    { id: 'two', name: 'Phones', amount: 20, partnerAmount: 30 },
  ],
  fixedSide: 'savings',
  fixedAmount: 300,
};
describe('household budget', () => {
  it('counts personal allowances once and both shares of split costs', () => {
    expect(budgetTotals(budget)).toEqual({
      personal: 300,
      shared: 150,
      available: 550,
      savings: 300,
      investment: 250,
      shortfall: 0,
    });
    expect(personalBalance(budget.self)).toBe(50);
    expect(personalBalance(budget.partner)).toBe(-30);
  });
  it('keeps the chosen side fixed within the available balance', () => {
    expect(budgetTotals({ ...budget, fixedSide: 'investment' })).toMatchObject({
      investment: 300,
      savings: 250,
    });
    expect(budgetTotals({ ...budget, income: 500 })).toMatchObject({
      savings: 50,
      investment: 0,
    });
    expect(budgetTotals({ ...budget, income: 400 })).toMatchObject({
      savings: 0,
      investment: 0,
      shortfall: 50,
    });
  });
  it('reports excess spending and avoids division by zero', () => {
    expect(budgetUsage(300, 400)).toEqual({ remaining: -100, percent: 133.3 });
    expect(budgetUsage(0, 20)).toEqual({ remaining: -20, percent: null });
  });
  it('compounds end-of-month contributions at annual effective rates', () => {
    expect(forecast(1000, 1000, 1)).toMatchObject({ total: 2000, gain: 0 });
    const year = forecast(1000, 1000, 12);
    expect(year.principal).toBe(24000);
    expect(year.saved).toBe(12164);
    expect(year.invested).toBe(12273);
  });
});
