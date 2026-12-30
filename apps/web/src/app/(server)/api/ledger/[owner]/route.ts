import { NextResponse } from 'next/server';

import {
  createLedgerEntrySchema,
  deleteLedgerEntrySchema,
  ledgerAccessSchema,
  ledgerMonthSchema,
  ledgerOptionChangeSchema,
  privateOwnerSchema,
  updateLedgerEntrySchema,
} from '@repo/validator/household/ledger';

import { ledgerAccess } from '~/application/household/private-ledger';

const headers = { 'Cache-Control': 'private, no-store' };
function failure(status: number, message: string) {
  return NextResponse.json({ ok: false, message }, { status, headers });
}
async function handle(
  request: Request,
  { params }: { params: Promise<{ owner: string }> },
) {
  const result = privateOwnerSchema.safeParse((await params).owner);
  if (!result.success) return failure(404, '가계부를 찾을 수 없습니다.');
  const access = ledgerAccess(result.data);
  const invalid = () => failure(400, '입력값을 확인해주세요.');
  const locked = () => failure(401, '가계부가 잠겼습니다.');
  const auth = request.headers.get('authorization');
  if (request.headers.get('sec-fetch-site') === 'cross-site')
    return failure(403, '허용되지 않은 요청입니다.');
  try {
    if (request.method === 'PATCH') {
      if (
        request.headers.get('content-type')?.split(';')[0] !==
        'application/json'
      )
        return invalid();
      const body: unknown = await request.json().catch(() => null);
      const option = ledgerOptionChangeSchema.safeParse(body);
      if (option.success) {
        const ledger = access.authorize(auth);
        if (!ledger) return locked();
        return NextResponse.json(await ledger.changeOption(option.data), {
          headers,
        });
      }
      const input = ledgerAccessSchema.safeParse(body);
      if (!input.success) return invalid();
      const action = input.data;
      if (action.action === 'lock' || action.action === 'touch') {
        if (!access.authorize(auth)) return locked();
        if (action.action === 'lock') access.clear();
        return new NextResponse(null, { status: 204, headers });
      }
      if (!('password' in action)) return invalid();
      const opened = await access.unlock(
        action.password,
        action.action === 'setup',
      );
      if (opened.status === 429)
        return failure(429, '잠시 후 다시 시도해주세요.');
      if (opened.status !== 200)
        return failure(401, '비밀번호 또는 설정 상태를 확인해주세요.');
      return NextResponse.json({ token: opened.token }, { headers });
    }
    const ledger = access.authorize(auth);
    if (!ledger) return locked();
    if (request.method === 'GET') {
      const month = ledgerMonthSchema.safeParse(
        new URL(request.url).searchParams.get('month'),
      );
      if (!month.success) return invalid();
      return NextResponse.json(await ledger.getPageData(month.data), {
        headers,
      });
    }
    const body: unknown = await request.json().catch(() => null);
    if (request.method === 'DELETE') {
      const parsed = deleteLedgerEntrySchema.safeParse(body);
      if (!parsed.success) return invalid();
      await ledger.deleteEntry(parsed.data.id);
      return NextResponse.json({ ok: true }, { headers });
    }
    if (request.method === 'POST') {
      const parsed = createLedgerEntrySchema.safeParse(body);
      if (!parsed.success) return invalid();
      return NextResponse.json(
        { ok: true, data: await ledger.createEntry(parsed.data) },
        { headers },
      );
    }
    const parsed = updateLedgerEntrySchema.safeParse(body);
    if (!parsed.success) return invalid();
    return NextResponse.json(
      { ok: true, data: await ledger.updateEntry(parsed.data) },
      { headers },
    );
  } catch {
    return failure(500, '개인 가계부 파일을 확인해주세요.');
  }
}
export {
  handle as GET,
  handle as POST,
  handle as PUT,
  handle as DELETE,
  handle as PATCH,
};
