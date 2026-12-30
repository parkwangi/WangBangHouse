import 'server-only';

import { randomBytes } from 'node:crypto';

import type { PrivateOwner } from '@repo/api/household/ledger/types';
import { privateLedgerFile } from '@repo/repositories/household/ledger';

const timeout = 5 * 60 * 1000;

export function createLedgerAccess(
  file: ReturnType<typeof privateLedgerFile>,
  now = Date.now,
) {
  type Repository = NonNullable<Awaited<ReturnType<typeof file.open>>>;
  let session:
    | { token: string; repository: Repository; expires: number }
    | undefined;
  let expiry: ReturnType<typeof setTimeout> | undefined;
  let attempts: number[] = [];
  let opening = false;
  function clear() {
    clearTimeout(expiry);
    session = undefined;
  }
  function touch() {
    if (!session) return;
    session.expires = now() + timeout;
    clearTimeout(expiry);
    expiry = setTimeout(clear, timeout);
    expiry.unref();
  }
  async function unlock(password: string, setup: boolean) {
    attempts = attempts.filter((time) => time > now() - timeout);
    if (opening || attempts.length >= 5) return { status: 429 } as const;
    attempts.push(now());
    opening = true;
    try {
      const repository = await file.open(password, setup);
      if (!repository) return { status: 401 } as const;
      attempts = [];
      const token = randomBytes(32).toString('hex');
      session = { token, repository, expires: now() + timeout };
      touch();
      return { status: 200, token } as const;
    } finally {
      opening = false;
    }
  }
  function authorize(header: string | null) {
    if (!session || header !== `Bearer ${session.token}`) return null;
    if (now() >= session.expires) {
      clear();
      return null;
    }
    touch();
    return session.repository;
  }
  return { unlock, authorize, clear };
}

const access = {
  wang: createLedgerAccess(privateLedgerFile('wang')),
  yena: createLedgerAccess(privateLedgerFile('yena')),
};
export function ledgerAccess(owner: PrivateOwner) {
  return access[owner];
}
export function hasPassword(owner: PrivateOwner) {
  return privateLedgerFile(owner).configured();
}
