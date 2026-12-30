import type { Budget } from '@repo/api/household/budget';

export function personalBalance(person: Budget['self']) {
  return person.allowance - person.lunch * person.days - person.transit;
}

export function sharedLimit(budget: Budget) {
  return budget.items.reduce(
    (total, item) => total + item.amount + (item.partnerAmount ?? 0),
    0,
  );
}

export function budgetTotals(budget: Budget) {
  const personal = budget.self.allowance + budget.partner.allowance;
  const shared = sharedLimit(budget);
  const remaining = budget.income - personal - shared;
  const available = Math.max(remaining, 0);
  const fixed = Math.min(budget.fixedAmount, available);
  const savings = budget.fixedSide === 'savings' ? fixed : available - fixed;
  return {
    personal,
    shared,
    available,
    shortfall: Math.max(0, -remaining),
    savings,
    investment: available - savings,
  };
}

export function forecast(savings: number, investment: number, months: number) {
  function project(payment: number, annualRate: number) {
    const rate = Math.log1p(annualRate) / 12;
    return Math.round((payment * Math.expm1(months * rate)) / Math.expm1(rate));
  }
  const saved = project(savings, 0.03);
  const invested = project(investment, 0.05);
  const principal = (savings + investment) * months;
  const total = saved + invested;
  return { principal, saved, invested, gain: total - principal, total };
}

export function budgetUsage(limit: number, spent: number) {
  return {
    remaining: limit - spent,
    percent: limit > 0 ? Math.round((spent / limit) * 1000) / 10 : null,
  };
}

export function won(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}
