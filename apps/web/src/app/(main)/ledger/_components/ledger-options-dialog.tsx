'use client';

import { useState, useTransition } from 'react';
import { Pencil, SlidersHorizontal, Trash2 } from 'lucide-react';

import type {
  LedgerCategoryOptions,
  LedgerOptionChange,
} from '@repo/api/household/ledger/types';
import { Button } from '@repo/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@repo/ui/components/dialog';
import { Input } from '@repo/ui/components/input';
import { ledgerOptionChangeSchema } from '@repo/validator/household/ledger';

import { getApiErrorMessage } from '~/api/error';
import { useLedgerActions } from './ledger-actions';

const groups = [
  ['expense', '지출', '지출 카테고리'],
  ['income', '수입', '수입 카테고리'],
  ['payment', '결제수단', '결제수단'],
] as const;

export function LedgerOptionsDialog({
  options,
  disabled,
}: {
  options: LedgerCategoryOptions;
  disabled: boolean;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled}>
          <SlidersHorizontal aria-hidden="true" />
          항목 관리
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] min-w-0 overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>항목 관리</DialogTitle>
          <DialogDescription>
            이 가계부의 모든 달에 적용됩니다.
          </DialogDescription>
        </DialogHeader>
        <OptionEditor initial={options} />
      </DialogContent>
    </Dialog>
  );
}

function OptionEditor({ initial }: { initial: LedgerCategoryOptions }) {
  const { api, refresh } = useLedgerActions();
  const [options, setOptions] = useState(initial);
  const [group, setGroup] = useState<LedgerOptionChange['group']>('expense');
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, startTransition] = useTransition();
  const label = groups.find(([value]) => value === group)?.[2];

  function reset() {
    setNotice('');
    setEditing(null);
    setRemoving(null);
    setDraft('');
    setMessage('');
  }

  function save(change: LedgerOptionChange) {
    const parsed = ledgerOptionChangeSchema.safeParse(change);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? '이름을 확인해주세요.');
      return;
    }
    startTransition(async () => {
      try {
        const result = await api.changeOption(parsed.data);
        if (!result.ok || !result.data) {
          setMessage(
            result.ok
              ? '목록을 새로고침해주세요.'
              : (result.message ?? '항목을 변경하지 못했습니다.'),
          );
          return;
        }
        setOptions(result.data);
        reset();
        setNotice(
          change.action === 'add'
            ? `‘${change.name}’ 추가 완료`
            : change.action === 'rename'
              ? '이름을 수정했습니다.'
              : '목록에서 삭제했습니다.',
        );
        refresh();
      } catch (error) {
        setMessage(
          await getApiErrorMessage(error, '항목을 변경하지 못했습니다.'),
        );
      }
    });
  }

  return (
    <fieldset disabled={pending} className="grid min-w-0 gap-3">
      <div
        role="group"
        aria-label="관리할 항목"
        className="bg-muted grid grid-cols-3 gap-1 rounded-lg p-1"
      >
        {groups.map(([value, title]) => (
          <Button
            key={value}
            type="button"
            aria-pressed={group === value}
            variant="ghost"
            className="text-muted-foreground aria-pressed:bg-background aria-pressed:text-foreground px-1 aria-pressed:shadow-sm"
            onClick={() => {
              if (group !== value) {
                reset();
                setGroup(value);
              }
            }}
          >
            {title}
          </Button>
        ))}
      </div>
      {removing ? (
        <div className="bg-muted grid gap-2 rounded-md p-3 text-sm">
          <p className="break-all">
            ‘{removing}’ 항목을 삭제할까요? 기존 내역에는 이름이 남습니다.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={reset}>
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                save({ action: 'remove', group, name: removing });
              }}
            >
              삭제
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="grid min-w-0 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            save(
              editing
                ? { action: 'rename', group, name: editing, newName: draft }
                : { action: 'add', group, name: draft },
            );
          }}
        >
          <label htmlFor="option-name" className="text-sm font-medium">
            {label} {editing ? '이름 수정' : '추가'}
          </label>
          <div className="flex min-w-0 gap-2">
            <Input
              id="option-name"
              value={draft}
              maxLength={40}
              placeholder={
                group === 'payment' ? '예: 생활비 카드' : '이름 입력'
              }
              onChange={(e) => {
                setDraft(e.target.value);
                setNotice('');
                setMessage('');
              }}
            />
            {editing && (
              <Button type="button" variant="outline" onClick={reset}>
                취소
              </Button>
            )}
            <Button
              type="submit"
              disabled={!draft.trim() || draft.trim() === editing}
            >
              {editing ? '저장' : '추가'}
            </Button>
          </div>
          {editing && (
            <p className="text-muted-foreground text-xs">
              기존 내역의 이름도 함께 바뀝니다.
            </p>
          )}
        </form>
      )}
      {message && (
        <p role="alert" className="text-negative text-sm">
          {message}
        </p>
      )}
      {notice && (
        <p role="status" className="text-positive text-sm break-all">
          {notice}
        </p>
      )}
      <ul
        key={group}
        className="max-h-[40dvh] min-w-0 divide-y overflow-y-auto border-t"
      >
        {options[group].map((name) => (
          <li key={name} className="flex items-center gap-1 py-1">
            <span className="mr-auto min-w-0 text-sm break-all">{name}</span>
            <Button
              aria-label={`${name} 수정`}
              size="icon"
              variant="ghost"
              onClick={() => {
                reset();
                setEditing(name);
                setDraft(name);
              }}
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              aria-label={`${name} 삭제`}
              size="icon"
              variant="ghost"
              className="text-muted-foreground hover:text-negative"
              onClick={() => {
                reset();
                setRemoving(name);
              }}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        ))}
        {!options[group].length && (
          <li className="text-muted-foreground py-6 text-center text-sm">
            등록된 항목이 없습니다.
          </li>
        )}
      </ul>
    </fieldset>
  );
}
