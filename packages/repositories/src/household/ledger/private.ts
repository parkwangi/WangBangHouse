import 'server-only';

import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scrypt,
} from 'node:crypto';
import {
  link,
  mkdir,
  readFile,
  stat,
  unlink,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

import type { PrivateOwner } from '@repo/api/household/ledger/types';

import { createFileLedgerRepository, writeLedgerFile } from './file-repository';

const envelope = z.object({
  version: z.literal(1),
  salt: z.string().regex(/^[a-f0-9]{32}$/),
  iv: z.string().regex(/^[a-f0-9]{24}$/),
  tag: z.string().regex(/^[a-f0-9]{32}$/),
  ciphertext: z.string().min(1),
});

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      Buffer.from(salt, 'hex'),
      32,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      },
    );
  });
}

export function privateLedgerFile(
  owner: PrivateOwner,
  directory = path.join(process.cwd(), 'storage', 'local'),
) {
  const filePath = path.join(directory, `ledger-${owner}.json`);
  const context = Buffer.from(`ledger:v1:${owner}`);
  async function configured() {
    try {
      await stat(filePath);
      return true;
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT')
        return false;
      throw error;
    }
  }
  async function readEnvelope() {
    return envelope.parse(JSON.parse(await readFile(filePath, 'utf8')));
  }
  async function open(password: string, setup: boolean) {
    const exists = await configured();
    if (exists === setup) return null;
    const salt = setup
      ? randomBytes(16).toString('hex')
      : (await readEnvelope()).salt;
    const key = await deriveKey(password, salt);
    function encrypt(content: string) {
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, iv);
      cipher.setAAD(context);
      const ciphertext = Buffer.concat([
        cipher.update(content, 'utf8'),
        cipher.final(),
      ]);
      return JSON.stringify({
        version: 1,
        salt,
        iv: iv.toString('hex'),
        tag: cipher.getAuthTag().toString('hex'),
        ciphertext: ciphertext.toString('base64'),
      });
    }
    async function read() {
      const file = await readEnvelope();
      const decipher = createDecipheriv(
        'aes-256-gcm',
        key,
        Buffer.from(file.iv, 'hex'),
      );
      decipher.setAAD(context);
      decipher.setAuthTag(Buffer.from(file.tag, 'hex'));
      return Buffer.concat([
        decipher.update(Buffer.from(file.ciphertext, 'base64')),
        decipher.final(),
      ]).toString('utf8');
    }
    if (setup) {
      await mkdir(directory, { recursive: true });
      const temporary = `${filePath}.${randomBytes(16).toString('hex')}.tmp`;
      try {
        await writeFile(
          temporary,
          encrypt(JSON.stringify({ version: 1, entries: [] })),
          { flag: 'wx', mode: 0o600 },
        );
        // Publish only if another first-time setup has not claimed this ledger.
        await link(temporary, filePath);
      } finally {
        await unlink(temporary).catch(() => undefined);
      }
    } else {
      try {
        await read();
      } catch {
        key.fill(0);
        return null;
      }
    }
    return createFileLedgerRepository({
      filePath,
      storage: {
        read,
        write: async (content) => writeLedgerFile(filePath, encrypt(content)),
      },
    });
  }
  return { configured, open };
}
