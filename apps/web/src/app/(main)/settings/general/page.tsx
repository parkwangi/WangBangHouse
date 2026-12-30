'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { householdSettingsSchema } from '@repo/validator/household/settings';

import { saveHousehold } from '~/api/client/settings';
import { useHousehold } from '../../_components/household';

export default function GeneralSettingsPage() {
  const settings = useHousehold();
  const router = useRouter();
  const [draft, setDraft] = useState(settings);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function save() {
    const parsed = householdSettingsSchema.safeParse(draft);
    if (!parsed.success) {
      setMessage('두 사람의 이름을 서로 다르게 입력해주세요.');
      return;
    }
    setBusy(true);
    try {
      setDraft(await saveHousehold(parsed.data));
      setMessage('설정을 저장했습니다.');
      router.refresh();
    } catch {
      setMessage('설정을 저장하지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-4 md:p-6">
      <h2 className="text-2xl font-semibold">기본 설정</h2>
      <Card className="gap-5 p-5">
        <div>
          <h3 className="font-semibold">이름과 대표 색상</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            가계부와 월예산에 표시할 이름과 가계부 색상을 정하세요. 이름을
            바꿔도 기록과 비밀번호는 그대로 유지됩니다.
          </p>
        </div>
        {(['wang', 'yena'] as const).map((owner) => {
          const label = settings[owner].name;
          return (
            <div
              key={owner}
              className="grid grid-cols-[1fr_auto] items-end gap-3"
            >
              <label htmlFor={owner} className="grid gap-2 text-sm font-medium">
                {label} 가계부 표시 이름
                <Input
                  id={owner}
                  maxLength={12}
                  value={draft[owner].name}
                  onChange={(event) => {
                    setDraft({
                      ...draft,
                      [owner]: { ...draft[owner], name: event.target.value },
                    });
                    setMessage('');
                  }}
                />
              </label>
              <Input
                aria-label={`${label} 대표 색상`}
                type="color"
                className="w-14 cursor-pointer p-1"
                value={draft[owner].color}
                onChange={(event) => {
                  setDraft({
                    ...draft,
                    [owner]: { ...draft[owner], color: event.target.value },
                  });
                  setMessage('');
                }}
              />
            </div>
          );
        })}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm">
            {message}
          </p>
          <Button disabled={busy} onClick={() => void save()}>
            설정 저장
          </Button>
        </div>
      </Card>
    </main>
  );
}
