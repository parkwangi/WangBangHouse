import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { BUDGET_CONTRACT_ALLOWED_EXTENSIONS } from '@repo/constants/wedding';

import { pool } from '../../db/pool';

const contractsDirectory = path.join(process.cwd(), 'storage', 'contracts');

interface ContractRow {
  id: string;
  storage_path: string;
  original_file_name: string;
  mime_type: string;
}

export async function storeBudgetContract(budgetItemId: string, file: File) {
  await mkdir(contractsDirectory, { recursive: true });

  const extension = getExtension(file.name);
  const storedFileName = `${randomUUID()}${extension}`;
  const absolutePath = path.join(contractsDirectory, storedFileName);
  const storagePath = path.posix.join('storage', 'contracts', storedFileName);

  await writeFile(absolutePath, Buffer.from(await file.arrayBuffer()));

  try {
    const result = await pool.query<ContractRow>(
      `
        insert into documents (
          related_type,
          related_id,
          title,
          document_type,
          storage_provider,
          storage_path,
          original_file_name,
          mime_type,
          size_bytes
        )
        values ('budget_item', $1, $2, 'contract', 'local', $3, $4, $5, $6)
        returning id, storage_path, original_file_name, mime_type
      `,
      [budgetItemId, file.name, storagePath, file.name, file.type, file.size],
    );

    return result.rows[0];
  } catch (error) {
    await unlink(absolutePath).catch(() => undefined);
    throw error;
  }
}

export async function readBudgetContract(documentId: string) {
  const result = await pool.query<ContractRow>(
    `
      select id, storage_path, original_file_name, mime_type
      from documents
      where id = $1
        and related_type = 'budget_item'
        and document_type = 'contract'
    `,
    [documentId],
  );
  const contract = result.rows[0];

  if (!contract) return null;

  const absolutePath = path.resolve(process.cwd(), contract.storage_path);
  if (!absolutePath.startsWith(`${contractsDirectory}${path.sep}`)) return null;

  return {
    ...contract,
    content: await readFile(absolutePath),
  };
}

function getExtension(fileName: string) {
  const extension = path.extname(fileName).toLowerCase();
  return BUDGET_CONTRACT_ALLOWED_EXTENSIONS.some(
    (allowedExtension) => allowedExtension === extension,
  )
    ? extension
    : '';
}
