import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';

import { privateLedgerFile } from '@repo/repositories/household/ledger';

import { createLedgerAccess } from './private-ledger';

vi.mock('server-only', () => ({}));

const directories: string[] = [];
afterEach(async () => {
  for (const directory of directories.splice(0))
    await rm(directory, { recursive: true, force: true });
});

async function setup() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'personal-ledger-'));
  directories.push(directory);
  let time = 0;
  const wang = createLedgerAccess(
    privateLedgerFile('wang', directory),
    () => time,
  );
  const yena = createLedgerAccess(
    privateLedgerFile('yena', directory),
    () => time,
  );
  return {
    directory,
    wang,
    yena,
    advance: (duration: number) => {
      time += duration;
    },
  };
}

const password = 'test-only-passphrase';
it('isolates records and categories, encrypts the file and requires a fresh token after locking', async () => {
  const { wang, yena, directory } = await setup();
  const opened = await wang.unlock(password, true);
  if (opened.status !== 200) throw new Error('Setup failed');
  const auth = `Bearer ${opened.token}`;
  const ledger = wang.authorize(auth);
  if (!ledger) throw new Error('Missing ledger');
  const entry = await ledger.createEntry({
    type: 'expense',
    amount: 500,
    title: 'private title',
    occurredOn: '2026-12-02',
    category: 'private category',
  });
  await ledger.changeOption({
    group: 'payment',
    action: 'add',
    name: 'private card',
  });
  const stored = await readFile(
    path.join(directory, 'ledger-wang.json'),
    'utf8',
  );
  expect(stored).not.toContain('private card');
  expect(stored).not.toContain(password);
  expect(stored).not.toContain(entry.title);
  expect(stored).not.toContain(entry.category);
  const other = await yena.unlock(password, true);
  if (other.status !== 200) throw new Error('Second setup failed');
  expect(yena.authorize(auth)).toBeNull();
  const otherLedger = yena.authorize(`Bearer ${other.token}`);
  if (!otherLedger) throw new Error('Missing second ledger');
  const page = await otherLedger.getPageData('2026-12');
  expect(page.entries).toEqual([]);
  expect(page.categoryOptions.payment).not.toContain('private card');
  expect(page.categoryOptions.expense).not.toContain(entry.category);
  await expect(otherLedger.deleteEntry(entry.id)).rejects.toThrow();
  wang.clear();
  yena.clear();
  expect(wang.authorize(auth)).toBeNull();
  expect(await wang.unlock('different password', true)).toEqual({
    status: 401,
  });
  expect(await wang.unlock('different password', false)).toEqual({
    status: 401,
  });
  const next = await wang.unlock(password, false);
  if (next.status !== 200) throw new Error('Reopen failed');
  expect(wang.authorize(auth)).toBeNull();
  const reopened = wang.authorize(`Bearer ${next.token}`);
  expect(
    (await reopened?.getPageData('2026-12'))?.categoryOptions.payment,
  ).toContain('private card');
  expect((await reopened?.getPageData('2026-12'))?.entries).toEqual([entry]);
  wang.clear();
});
it('throttles attempts per owner and expires sessions after five idle minutes', async () => {
  const { wang, yena, advance } = await setup();
  for (let i = 0; i < 5; i += 1)
    expect(await wang.unlock(password, false)).toEqual({ status: 401 });
  expect(await wang.unlock(password, true)).toEqual({ status: 429 });
  const other = await yena.unlock(password, true);
  if (other.status !== 200) throw new Error('Second setup failed');
  const auth = `Bearer ${other.token}`;
  advance(299000);
  expect(yena.authorize(auth)).not.toBeNull();
  advance(300000);
  expect(yena.authorize(auth)).toBeNull();
  expect((await wang.unlock(password, true)).status).toBe(200);
  wang.clear();
});
