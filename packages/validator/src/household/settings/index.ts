import { z } from 'zod';

const person = z.object({
  name: z.string().trim().min(1).max(12),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});
export const householdSettingsSchema = z
  .object({ wang: person, yena: person })
  .refine(
    (data) => data.wang.name !== data.yena.name,
    '두 사람의 이름을 다르게 입력해주세요.',
  );
