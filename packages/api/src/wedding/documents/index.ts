import type { KyInstance } from 'ky';
import ky from 'ky';
import { z } from 'zod';

import type { CreateDocumentInput } from '@repo/validator/wedding/documents';
import { createDocumentSchema } from '@repo/validator/wedding/documents';

import type { ApiActionResult } from '../../common/action-result';
import { vendorSchema } from '../vendors/schema';
import { documentMetadataSchema } from './schema';

const documentsPageResponseSchema = z.object({
  documents: z.array(documentMetadataSchema),
  vendors: z.array(vendorSchema),
});

export class WeddingDocumentsApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getDocumentsPageData() {
    const result = await this.client.get('documents').json();

    return documentsPageResponseSchema.parse(result);
  }

  async createDocument(input: CreateDocumentInput) {
    const payload = createDocumentSchema.parse(input);

    return this.client
      .post('documents', { json: payload })
      .json<ApiActionResult>();
  }
}
