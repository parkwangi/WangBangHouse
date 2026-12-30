import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export function createSettingsFile<T>(
  filePath: string,
  decode: (raw: unknown) => T,
  encode: (input: T) => unknown,
) {
  let pending = Promise.resolve();
  async function read() {
    let content: string;
    try {
      content = await readFile(filePath, 'utf8');
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
        return null;
      throw error;
    }
    return decode(JSON.parse(content));
  }

  async function write(input: T) {
    const file = encode(input);
    // Refuse to replace a damaged file even if the editor was opened before it changed.
    await read();
    await mkdir(path.dirname(filePath), { recursive: true });
    const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporaryPath, `${JSON.stringify(file, null, 2)}\n`, {
        mode: 0o600,
      });
      await rename(temporaryPath, filePath);
    } catch (error) {
      await unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
    return decode(file);
  }
  return {
    read,
    save: (input: T) => {
      const result = pending.then(() => write(input));
      pending = result.then(
        () => undefined,
        () => undefined,
      );
      return result;
    },
  };
}
