import path from 'node:path';

import { createFileLedgerRepository } from './file-repository';

const ledgerFilePath = path.join(
  process.cwd(),
  'storage',
  'local',
  'household-ledger.json',
);

const householdLedgerRepository = createFileLedgerRepository({
  filePath: ledgerFilePath,
});

export const {
  getPageData: getHouseholdLedgerPageData,
  changeOption: changeHouseholdLedgerOption,
  createEntry: createHouseholdLedgerEntry,
  updateEntry: updateHouseholdLedgerEntry,
  deleteEntry: deleteHouseholdLedgerEntry,
} = householdLedgerRepository;

export { privateLedgerFile } from './private';
