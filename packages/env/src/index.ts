import { z } from 'zod';

const requiredString = z.string().trim().min(1);

function read(name: string, schema: z.ZodType<string>, fallback?: string) {
  return schema.parse(process.env[name] ?? fallback);
}

export const env = {
  get kasiSpecialDayServiceKey() {
    return read('KASI_SPECIAL_DAY_SERVICE_KEY', requiredString);
  },
};
