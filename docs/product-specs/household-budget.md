# Household budget

Settings opens `/settings/budget`. The household shares one current plan.
Saving replaces the inputs in the ignored `apps/web/storage/local/household-budget.json`
file. There is no monthly generation, snapshot, or automatic ledger entry.

- Subtract two personal allowances and the sum of shared costs from take-home
  income. Split costs include both amounts. Lunch and transit are already
  included in each allowance and only reduce personal discretionary money.
- Cap the selected savings or investment amount at the available balance.
  The other side takes the rest. A deficit shows a shortfall and zero allocations.
- Estimate end-of-month deposits using effective annual rates of 3% for savings
  and 5% for investment, with no fees, taxes or initial balance.
- Compare all expenses in the selected ledger month with the current shared
  limit. Editing the plan changes historical comparisons without changing entries.
  A missing plan and a zero spending limit are distinct states.

The current app has no login. Both individual allowance columns belong to the
shared plan. Keep local files private.
