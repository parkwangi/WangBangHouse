import 'server-only';

import type { CreateDocumentInput } from '@repo/validator/wedding/documents';
import {
  createDocument,
  getDocuments,
} from '@repo/repositories/wedding/documents';
import { getVendors } from '@repo/repositories/wedding/vendors';

export async function getWeddingDocumentsPageData() {
  const [documents, vendors] = await Promise.all([
    getDocuments(),
    getVendors(),
  ]);

  return { documents, vendors };
}

export function createWeddingDocument(input: CreateDocumentInput) {
  return createDocument(input);
}
