import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';

import type { Budget } from '@repo/api/household/budget';

import { createBudgetRepository } from './index';

vi.mock('server-only', () => ({}));
const folders: string[] = [];
afterEach(async () => {
  for (const folder of folders.splice(0))
    await rm(folder, { recursive: true, force: true });
});

async function setup() {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'budget-test-'));
  folders.push(folder);
  const file = path.join(folder, 'budget.json');
  return { folder, file, repo: createBudgetRepository(file) };
}
const person = { allowance: 10, lunch: 0, days: 0, transit: 0 };
const input: Budget = {
  income: 100,
  self: person,
  partner: person,
  items: [],
  fixedSide: 'investment',
  fixedAmount: 5,
};

it('stores one setting across successive and concurrent saves', async () => {
  const { folder, repo } = await setup();
  expect(await repo.read()).toBeNull();
  expect(await readdir(folder)).toEqual([]);
  const last = { ...input, income: 200 };
  await Promise.all([repo.save(input), repo.save(last)]);
  expect(await repo.read()).toEqual(last);
  expect(await readdir(folder)).toEqual(['budget.json']);
});
it('rejects invalid input and never overwrites corrupt storage', async () => {
  const { file, repo } = await setup();
  await expect(repo.save({ ...input, income: -1 })).rejects.toThrow();
  await repo.save(input);
  await writeFile(file, 'broken');
  await expect(repo.read()).rejects.toThrow();
  await expect(repo.save(input)).rejects.toThrow();
  expect(await readFile(file, 'utf8')).toBe('broken');
});
