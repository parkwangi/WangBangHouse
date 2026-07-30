import { z } from 'zod';

export const documentMetadataSchema = z.object({
  id: z.string(),
  vendorId: z.string().nullable(),
  vendorName: z.string().nullable(),
  relatedType: z.string(),
  relatedId: z.string().nullable(),
  title: z.string(),
  documentType: z.string(),
  storageProvider: z.enum(['local', 's3', 'r2']),
  storagePath: z.string().nullable(),
  originalFileName: z.string().nullable(),
  mimeType: z.string().nullable(),
  sizeBytes: z.number().nullable(),
  memo: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
