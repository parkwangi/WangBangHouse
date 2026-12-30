'use client';

import { useEffect, useRef, useState } from 'react';
import { isHTTPError } from 'ky';
import { LockKeyhole } from 'lucide-react';

import type { HouseholdLedgerApi } from '@repo/api/household/ledger';
import type {
  HouseholdLedgerPageData,
  PrivateOwner,
} from '@repo/api/household/ledger/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';

import { personalLedgerApi } from '~/api/client/ledger';
import { useHousehold } from '../../_components/household';
import { LedgerActions } from './ledger-actions';
import { HouseholdLedgerPage } from './ledger-page';

interface PrivateLedgerProps {
  owner: PrivateOwner;
  configured: boolean;
  initialMonth: string;
  limit: number | null | undefined;
}

export function PrivateLedger({
  owner,
  configured,
  initialMonth,
  limit,
}: PrivateLedgerProps) {
  const [setup, setSetup] = useState(!configured);
  const [api, setApi] = useState<HouseholdLedgerApi | null>(null);
  const [data, setData] = useState<HouseholdLedgerPageData | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const revision = useRef(0);
  const person = useHousehold()[owner];
  const title = `${person.name} 가계부`;

  function lock(reason: string) {
    revision.current += 1;
    setApi(null);
    setData(null);
    setMessage(reason);
  }
  useEffect(() => {
    if (!api) return;
    let lastTouch = Date.now();
    let lastActivity = lastTouch;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    function expire() {
      if (active) lock('가계부가 잠겼습니다.');
    }
    function checkIdle() {
      if (Date.now() - lastActivity < 300000) return false;
      expire();
      return true;
    }
    function activity() {
      if (checkIdle()) return;
      lastActivity = Date.now();
      clearTimeout(timer);
      timer = setTimeout(expire, 300000);
      if (Date.now() - lastTouch >= 60000) {
        lastTouch = Date.now();
        void api?.access({ action: 'touch' }).catch(expire);
      }
    }
    activity();
    window.addEventListener('pointerdown', activity);
    window.addEventListener('keydown', activity);
    window.addEventListener('scroll', activity, true);
    window.addEventListener('pagehide', expire);
    document.addEventListener('visibilitychange', checkIdle);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', checkIdle);
      clearTimeout(timer);
      window.removeEventListener('pointerdown', activity);
      window.removeEventListener('keydown', activity);
      window.removeEventListener('scroll', activity, true);
      window.removeEventListener('pagehide', expire);
      void api.access({ action: 'lock' }).catch(() => undefined);
    };
  }, [api]);

  async function unlock(form: HTMLFormElement) {
    const fields = new FormData(form);
    const password = fields.get('password');
    if (typeof password !== 'string') return;
    if (setup && password !== fields.get('confirm')) {
      setMessage('비밀번호가 서로 다릅니다.');
      return;
    }
    if (password.trim().length < 8) {
      setMessage('비밀번호는 8자 이상 입력해주세요.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const result = await personalLedgerApi(owner).access({
        action: setup ? 'setup' : 'unlock',
        password,
      });
      if (!result) return;
      setSetup(false);
      form.reset();
      const client = personalLedgerApi(owner, result.token);
      const page = await client.getPageData(initialMonth);
      setData(page);
      setApi(client);
    } catch (error) {
      if (isHTTPError(error) && error.response.status === 429)
        setMessage('시도 횟수를 초과했습니다. 5분 후 다시 시도해주세요.');
      else if (isHTTPError(error) && error.response.status === 401)
        setMessage(
          setup
            ? '이미 설정된 가계부입니다. 새로고침해주세요.'
            : '비밀번호를 확인해주세요.',
        );
      else
        setMessage('가계부를 열지 못했습니다. 새로고침 후 다시 시도해주세요.');
    } finally {
      setBusy(false);
    }
  }
  function load(month: string) {
    if (!api) return;
    const request = ++revision.current;
    void api
      .getPageData(month)
      .then((page) => {
        if (request === revision.current) setData(page);
      })
      .catch(() => {
        if (request === revision.current) lock('가계부를 다시 열어주세요.');
      });
  }
  if (api && data)
    return (
      <LedgerActions.Provider
        value={{
          api,
          refresh: () => {
            load(data.month);
          },
        }}
      >
        <HouseholdLedgerPage
          key={data.month}
          data={data}
          title={title}
          limit={limit}
          setupError={null}
          onMonth={load}
          onLock={() => {
            lock('가계부를 잠갔습니다.');
          }}
        />
      </LedgerActions.Provider>
    );
  return (
    <main className="mx-auto max-w-md px-4 py-10 md:py-20">
      <Card className="gap-5 p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="bg-muted flex size-12 items-center justify-center rounded-full">
            <LockKeyhole style={{ color: person.color }} className="size-5" />
          </div>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="text-muted-foreground text-sm">
            {setup
              ? '처음 사용할 비밀번호를 설정하세요. 비밀번호를 잊으면 기록을 복구할 수 없습니다.'
              : '비밀번호를 입력해 개인 가계부를 열어주세요.'}
          </p>
        </div>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void unlock(event.currentTarget);
          }}
        >
          <label
            htmlFor="ledger-password"
            className="grid gap-2 text-sm font-medium"
          >
            비밀번호
            <Input
              id="ledger-password"
              name="password"
              type="password"
              autoComplete={setup ? 'new-password' : 'current-password'}
              required
              minLength={8}
              maxLength={128}
              placeholder={setup ? '8자 이상' : '비밀번호 입력'}
            />
          </label>
          {setup && (
            <label
              htmlFor="ledger-confirm"
              className="grid gap-2 text-sm font-medium"
            >
              비밀번호 확인
              <Input
                id="ledger-confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
              />
            </label>
          )}
          {message && (
            <p role="status" className="text-sm">
              {message}
            </p>
          )}
          <Button disabled={busy} className="h-11">
            {busy ? '확인 중…' : setup ? '비밀번호 설정' : '잠금 해제'}
          </Button>
        </form>
      </Card>
    </main>
  );
}
