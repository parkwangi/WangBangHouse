import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { BUDGET_CONTRACT_ALLOWED_EXTENSIONS } from '@repo/constants/wedding';

import type { BudgetContractMetadata } from '../file-repository';
import { weddingFileRepository } from '../file-repository';

const contractsDirectory = path.join(
  process.cwd(),
  'storage',
  'local',
  'wedding-contracts',
);
const contractStoragePrefix = 'storage/local/wedding-contracts/';

export async function storeBudgetContract(budgetItemId: string, file: File) {
  await mkdir(contractsDirectory, { recursive: true });

  const contractId = randomUUID();
  const extension = getExtension(file.name);
  const storedFileName = `${randomUUID()}${extension}`;
  const absolutePath = path.join(contractsDirectory, storedFileName);
  const storagePath = path.posix.join(
    'storage',
    'local',
    'wedding-contracts',
    storedFileName,
  );

  await writeFile(absolutePath, Buffer.from(await file.arrayBuffer()));

  try {
    await weddingFileRepository.mutate((weddingFile) => {
      const budgetItem = weddingFile.budgetItems.find(
        (item) => item.id === budgetItemId,
      );
      if (!budgetItem) throw new Error('예산 항목을 찾을 수 없습니다.');

      const contract: BudgetContractMetadata = {
        id: contractId,
        budgetItemId,
        storagePath,
        originalFileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        createdAt: new Date().toISOString(),
      };
      weddingFile.contracts.push(contract);
      budgetItem.contractId = contractId;
      budgetItem.contractFileName = file.name;
      budgetItem.updatedAt = contract.createdAt;
    });

    return {
      id: contractId,
      storage_path: storagePath,
      original_file_name: file.name,
      mime_type: file.type || 'application/octet-stream',
    };
  } catch (error) {
    await unlink(absolutePath).catch(() => undefined);
    throw error;
  }
}

export async function readBudgetContract(contractId: string) {
  const weddingFile = await weddingFileRepository.read();
  const contract = weddingFile.contracts.find(
    (entry) => entry.id === contractId,
  );

  if (!contract) return null;

  const absolutePath = resolveContractPath(contract.storagePath);
  if (!absolutePath) return null;

  return {
    id: contract.id,
    storage_path: contract.storagePath,
    original_file_name: contract.originalFileName,
    mime_type: contract.mimeType,
    content: await readFile(absolutePath),
  };
}

function resolveContractPath(storagePath: string) {
  if (!storagePath.startsWith(contractStoragePrefix)) return null;

  const storedFileName = storagePath.slice(contractStoragePrefix.length);
  if (!storedFileName || storedFileName !== path.basename(storedFileName)) {
    return null;
  }

  return path.join(contractsDirectory, storedFileName);
}

function getExtension(fileName: string) {
  const extension = path.extname(fileName).toLowerCase();
  return BUDGET_CONTRACT_ALLOWED_EXTENSIONS.some(
    (allowedExtension) => allowedExtension === extension,
  )
    ? extension
    : '';
}
