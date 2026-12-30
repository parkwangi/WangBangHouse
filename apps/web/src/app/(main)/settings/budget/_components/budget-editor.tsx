'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from 'lucide-react';

import type { Budget } from '@repo/api/household/budget';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { budgetSchema } from '@repo/validator/household/budget';

import { householdBudgetApi } from '~/api/client/budget';
import { budgetTotals, personalBalance, won } from '~/lib/budget';
import { useHousehold } from '../../../_components/household';
import { BudgetOverview, Forecast } from './budget-overview';

type Item = Budget['items'][number];

function Amount({
  label,
  value,
  onChange,
  days = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  days?: boolean;
}) {
  return (
    <div className="relative min-w-0">
      <Input
        aria-label={label}
        className="pr-7 pl-2 text-right tabular-nums"
        inputMode="numeric"
        value={value === 0 ? '' : value.toLocaleString('ko-KR')}
        placeholder="0"
        onFocus={(event) => {
          event.currentTarget.select();
        }}
        onChange={(event) => {
          const input = event.currentTarget;
          const raw = input.value.replaceAll(',', '').trim();
          if (!/^\d*$/.test(raw)) return;
          const trailing = input.value
            .slice(input.selectionStart ?? input.value.length)
            .replaceAll(',', '').length;
          onChange(Math.min(Number(raw), days ? 31 : 99_999_999_999));
          // Preserve the caret relative to the digits when grouping separators move.
          queueMicrotask(() => {
            let position = input.value.length;
            for (let left = trailing; left > 0 && position > 0; ) {
              position -= 1;
              if (input.value[position] !== ',') left -= 1;
            }
            input.setSelectionRange(position, position);
          });
        }}
      />
      <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-2 flex items-center text-xs">
        {days ? '회' : '원'}
      </span>
    </div>
  );
}

function PersonalFields({
  budget,
  change,
}: {
  budget: Budget;
  change: (patch: Partial<Budget>) => void;
}) {
  const { wang, yena } = useHousehold();
  const people = ['self', 'partner'] as const;
  const fields = [
    ['allowance', '생활비'],
    ['lunch', '점심 한 끼'],
    ['days', '월 점심 횟수'],
    ['transit', '월 교통비'],
  ] as const;
  return (
    <Card className="gap-4 p-5">
      <h3 className="font-semibold">수입과 개인 생활비</h3>
      <div className="grid grid-cols-2 items-center gap-2 text-sm">
        두 사람 실수령 합계
        <Amount
          label="두 사람 실수령 합계"
          value={budget.income}
          onChange={(income) => {
            change({ income });
          }}
        />
      </div>
      <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-2 border-t pt-4 text-sm">
        <span />
        <span className="text-center font-medium">{wang.name}</span>
        <span className="text-center font-medium">{yena.name}</span>
        {fields.map(([key, label]) => (
          <div key={key} className="contents">
            <span className="text-muted-foreground text-xs sm:text-sm">
              {label}
            </span>
            {people.map((person) => (
              <Amount
                key={person}
                days={key === 'days'}
                label={`${person === 'self' ? wang.name : yena.name} ${label}`}
                value={budget[person][key]}
                onChange={(value) => {
                  change({ [person]: { ...budget[person], [key]: value } });
                }}
              />
            ))}
          </div>
        ))}
        <span className="text-xs font-medium">자유 생활비</span>
        {people.map((person) => {
          const left = personalBalance(budget[person]);
          return (
            <strong
              key={person}
              className={`text-right text-xs break-all sm:text-sm ${
                left < 0 ? 'text-negative' : 'text-positive'
              }`}
            >
              {won(Math.abs(left))}
              {left < 0 ? ' 부족' : ''}
            </strong>
          );
        })}
      </div>
      <p className="text-muted-foreground text-xs">
        개인 생활비에서 점심비와 교통비를 뺀 금액이 자유 생활비예요.
      </p>
    </Card>
  );
}

function SharedItems({
  items,
  change,
  total,
}: {
  items: Item[];
  change: (items: Item[]) => void;
  total: number;
}) {
  const { wang, yena } = useHousehold();
  function patch(id: string, values: Partial<Item>) {
    change(
      items.map((item) => (item.id === id ? { ...item, ...values } : item)),
    );
  }
  const [dragged, setDragged] = useState<number | null>(null);
  function move(from: number, to: number) {
    const next = [...items];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    change(next);
  }
  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="font-semibold">공동생활비 · 고정비</h3>
        <strong>{won(total)}</strong>
      </div>
      <p className="text-muted-foreground text-xs">
        공동 가계부의 기준 금액이에요. 두 사람의 비용을 따로 입력할 수도 있어요.
      </p>
      <div className="divide-y">
        {items.map((item, index) => {
          const split = item.partnerAmount !== null;
          const sum = item.amount + (item.partnerAmount ?? 0);
          const label = item.name || `항목 ${index + 1}`;
          return (
            <div
              key={item.id}
              className="flex flex-col gap-2 py-3"
              onDragOver={(event) => {
                if (dragged !== null) event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged !== null) move(dragged, index);
                setDragged(null);
              }}
            >
              <div className="grid grid-cols-2 items-center gap-2">
                <Input
                  aria-label={`공동지출 항목 ${index + 1}`}
                  maxLength={40}
                  placeholder="항목 이름"
                  value={item.name}
                  onChange={(event) => {
                    patch(item.id, { name: event.target.value });
                  }}
                />
                {split ? (
                  <strong className="text-right text-sm">{won(sum)}</strong>
                ) : (
                  <Amount
                    label={`${label} 금액`}
                    value={item.amount}
                    onChange={(amount) => {
                      patch(item.id, { amount });
                    }}
                  />
                )}
              </div>
              {item.partnerAmount !== null && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-muted-foreground text-xs">
                    {wang.name}
                    <Amount
                      label={`${label} ${wang.name} 금액`}
                      value={item.amount}
                      onChange={(amount) => {
                        patch(item.id, { amount });
                      }}
                    />
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {yena.name}
                    <Amount
                      label={`${label} ${yena.name} 금액`}
                      value={item.partnerAmount}
                      onChange={(partnerAmount) => {
                        patch(item.id, { partnerAmount });
                      }}
                    />
                  </div>
                </div>
              )}
              <div className="text-muted-foreground flex items-center gap-1">
                <span
                  draggable
                  aria-hidden="true"
                  title="끌어서 순서 변경"
                  className="mr-1 hidden cursor-grab sm:block"
                  onDragStart={(event) => {
                    event.dataTransfer.setData(
                      'application/x-budget-item',
                      item.id,
                    );
                    setDragged(index);
                  }}
                  onDragEnd={() => {
                    setDragged(null);
                  }}
                >
                  <GripVertical className="size-4" />
                </span>
                <label className="mr-auto flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={split}
                    onChange={() => {
                      patch(
                        item.id,
                        split
                          ? { amount: sum, partnerAmount: null }
                          : {
                              amount: Math.floor(sum / 2),
                              partnerAmount: Math.ceil(sum / 2),
                            },
                      );
                    }}
                  />
                  인별 입력
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`${label} 위로`}
                  disabled={index === 0}
                  onClick={() => {
                    move(index, index - 1);
                  }}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`${label} 아래로`}
                  disabled={index === items.length - 1}
                  onClick={() => {
                    move(index, index + 1);
                  }}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`${label} 삭제`}
                  onClick={() => {
                    change(items.filter((row) => row.id !== item.id));
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      <Button
        variant="outline"
        type="button"
        disabled={items.length >= 100}
        onClick={() => {
          change([
            ...items,
            {
              id: crypto.randomUUID(),
              name: '',
              amount: 0,
              partnerAmount: null,
            },
          ]);
        }}
      >
        <Plus />
        항목 추가
      </Button>
    </Card>
  );
}

export function BudgetEditor({
  initial,
  configured,
}: {
  initial: Budget;
  configured: boolean;
}) {
  const { wang, yena } = useHousehold();
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [budget, setBudget] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const totals = budgetTotals(budget);
  const dirty = JSON.stringify(budget) !== JSON.stringify(saved);
  function change(patch: Partial<Budget>) {
    setBudget((current) => ({ ...current, ...patch }));
    setMessage('');
  }
  async function save() {
    const parsed = budgetSchema.safeParse(budget);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? '입력값을 확인해주세요.');
      return;
    }
    setSaving(true);
    try {
      const result = await householdBudgetApi.save(parsed.data);
      setSaved(result);
      setBudget(result);
      setMessage('월예산을 저장했습니다.');
      router.refresh();
    } catch {
      setMessage(
        '저장하지 못했습니다. 입력한 내용을 확인하고 다시 시도해주세요.',
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-5 p-4 tabular-nums md:p-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          우리 집 월예산
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          저장한 예산 하나로 모든 달의 공동 지출을 비교해요. 과거 내역에도 현재
          기준이 표시됩니다.
        </p>
      </div>
      <BudgetOverview budget={budget} />
      <fieldset
        disabled={saving}
        className="grid min-w-0 items-start gap-5 lg:grid-cols-2"
      >
        <div className="flex min-w-0 flex-col gap-5">
          <PersonalFields budget={budget} change={change} />
          <Card className="gap-4 p-5">
            <h3 className="font-semibold">저축과 투자</h3>
            <div className="bg-muted flex flex-wrap justify-between gap-2 rounded-lg p-3 text-sm">
              배분 가능 금액<strong>{won(totals.available)}</strong>
            </div>
            {(['savings', 'investment'] as const).map((side) => {
              const label = side === 'savings' ? '저축' : '투자';
              return (
                <label
                  key={side}
                  className="grid grid-cols-2 items-center gap-2 text-sm"
                >
                  <span>
                    {label}{' '}
                    <small className="text-muted-foreground">
                      {side === budget.fixedSide ? '고정' : '자동'} ·{' '}
                      {totals.available
                        ? Math.round((1000 * totals[side]) / totals.available) /
                          10
                        : 0}
                      %
                    </small>
                  </span>
                  <Amount
                    label={`${label} 금액`}
                    value={totals[side]}
                    onChange={(value) => {
                      change({
                        fixedSide: side,
                        fixedAmount: Math.min(value, totals.available),
                      });
                    }}
                  />
                </label>
              );
            })}
            <p className="text-muted-foreground text-xs/5">
              마지막으로 입력한 금액을 고정하고 나머지를 자동 배분해요.{' '}
              {budget.fixedAmount > totals.available
                ? `고정액 ${won(
                    budget.fixedAmount,
                  )} 중 배분 가능한 금액만 반영했어요.`
                : ''}
            </p>
          </Card>
          <Card className="gap-3 p-5 text-sm">
            <h3 className="text-base font-semibold">월급 배분 순서</h3>
            <p className="text-muted-foreground">
              두 사람의 월급을 모임통장에 모은 뒤 배분해요.
            </p>
            <ol className="grid gap-3">
              {[
                [`${wang.name} 생활비`, budget.self.allowance],
                [`${yena.name} 생활비`, budget.partner.allowance],
                ['공동지출 확보', totals.shared],
                ['저축통장', totals.savings],
                ['투자계좌', totals.investment],
              ].map(([name, value], index) => (
                <li className="flex justify-between" key={name}>
                  <span>
                    {index + 1}. {name}
                  </span>
                  <strong>{won(Number(value))}</strong>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <SharedItems
          items={budget.items}
          total={totals.shared}
          change={(items) => {
            change({ items });
          }}
        />
      </fieldset>
      <Forecast savings={totals.savings} investment={totals.investment} />
      <div className="bg-background sticky bottom-0 z-10 -mx-4 -mb-4 grid grid-cols-2 items-center gap-2 border-t px-4 py-3 md:mx-0 md:mb-0 md:grid-cols-[1fr_auto_auto] md:px-0">
        <p
          role="status"
          className="text-muted-foreground col-span-2 text-center text-sm empty:hidden md:col-span-1 md:text-left md:empty:block"
        >
          {message || (dirty ? '저장하지 않은 변경사항이 있어요.' : '')}
        </p>
        <Button
          className="h-11 md:h-9"
          variant="outline"
          disabled={!dirty || saving}
          onClick={() => {
            setBudget(saved);
            setMessage('');
          }}
        >
          변경 취소
        </Button>
        <Button
          className="h-11 md:h-9"
          disabled={saving || (!dirty && configured)}
          onClick={() => void save()}
        >
          {saving ? '저장 중…' : '월예산 저장'}
        </Button>
      </div>
    </main>
  );
}
