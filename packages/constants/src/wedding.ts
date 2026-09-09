export const WEDDING_DATE = '2027-05-29';

export const BUDGET_CONTRACT_ALLOWED_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
] as const;

export const BUDGET_CONTRACT_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
] as const;

export const BUDGET_CONTRACT_MAX_BYTES = 10 * 1024 * 1024;
