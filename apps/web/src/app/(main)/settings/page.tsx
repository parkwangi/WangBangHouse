import Link from 'next/link';

import { Alert, AlertDescription, AlertTitle } from '@repo/ui/components/alert';
import { Button } from '@repo/ui/components/button';

import { getWeddingSettingsPageData } from '~/application/wedding/settings';
import { WeddingSettingsForm } from './_components/wedding-settings-form';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const settings = await getWeddingSettingsPageData().catch(() => null);
  return (
    <main data-slot="settings-page" className="p-4 md:p-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-semibold">설정</h1>
          <Button asChild variant="outline">
            <Link href="/wedding/dashboard">결혼 준비 현황 보기</Link>
          </Button>
        </div>
        {settings ? (
          <WeddingSettingsForm settings={settings} />
        ) : (
          <Alert variant="destructive">
            <AlertTitle>Wedding 설정을 불러오지 못했습니다.</AlertTitle>
            <AlertDescription>
              저장 파일을 확인한 뒤 새로고침해주세요. 기존 데이터는 변경되지
              않았습니다.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </main>
  );
}
