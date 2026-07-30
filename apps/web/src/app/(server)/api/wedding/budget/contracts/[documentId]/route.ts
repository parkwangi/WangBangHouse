import { NextResponse } from 'next/server';

import { getWeddingBudgetContract } from '~/application/wedding/budget';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ documentId: string }> },
) {
  const { documentId } = await params;
  const contract = await getWeddingBudgetContract(documentId);

  if (!contract) {
    return NextResponse.json(
      { message: '계약서를 찾을 수 없습니다.' },
      { status: 404 },
    );
  }

  return new Response(new Uint8Array(contract.content), {
    headers: {
      'Content-Type': contract.mime_type || 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(contract.original_file_name)}`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
