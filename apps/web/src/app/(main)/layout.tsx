import { defaultSettings } from '@repo/api/household/settings';

import { getSettings } from '~/application/household/settings';
import { AppShell } from './_components/app-shell';

export const dynamic = 'force-dynamic';
export default async function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings().catch(() => null);
  return (
    <AppShell settings={settings ?? defaultSettings}>
      {!settings && (
        <p role="alert" className="text-negative p-3">
          기본 설정을 읽지 못해 기본 이름을 표시합니다. 설정 파일을
          확인해주세요.
        </p>
      )}
      {children}
    </AppShell>
  );
}
