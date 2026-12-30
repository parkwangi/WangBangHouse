import { getBudget } from '~/application/household/budget';
import { BudgetEditor } from './_components/budget-editor';

export const dynamic = 'force-dynamic';

export default async function BudgetPage() {
  const budget = await getBudget().catch(() => undefined);
  if (budget === undefined)
    return (
      <main className="p-6">
        <p role="alert">
          월예산을 불러올 수 없습니다. 기존 파일을 보호하기 위해 편집을
          중지했습니다. household-budget.json을 확인해주세요.
        </p>
      </main>
    );
  const person = { allowance: 0, lunch: 0, days: 20, transit: 0 };
  return (
    <BudgetEditor
      initial={
        budget ?? {
          income: 0,
          self: person,
          partner: person,
          items: [],
          fixedSide: 'savings',
          fixedAmount: 0,
        }
      }
      configured={budget !== null}
    />
  );
}
