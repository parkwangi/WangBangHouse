import type { Vendor } from '@repo/api/wedding/vendors/types';

import { VendorForm } from '~/app/(main)/wedding/vendors/_components/vendor-form';

interface VendorsDesktopPageProps {
  vendors: Vendor[];
  setupError: string | null;
}

export function VendorsDesktopPage({
  vendors,
  setupError,
}: VendorsDesktopPageProps) {
  return (
    <main className="p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex justify-end">
          <div className="border-border bg-background rounded-md border px-4 py-2">
            <p className="text-muted-foreground text-xs">등록 업체</p>
            <p className="text-lg font-semibold">{vendors.length}</p>
          </div>
        </div>
        {setupError ? <SetupNotice message={setupError} /> : null}

        <VendorForm disabled={Boolean(setupError)} />

        <section className="border-border overflow-x-auto rounded-md border">
          <table className="w-full min-w-200 table-fixed text-sm">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr className="border-b text-left">
                <th className="w-[22%] px-4 py-3 font-medium">업체명</th>
                <th className="w-[16%] px-4 py-3 font-medium">카테고리</th>
                <th className="w-[18%] px-4 py-3 font-medium">전화번호</th>
                <th className="w-[24%] px-4 py-3 font-medium">주소</th>
                <th className="w-[20%] px-4 py-3 font-medium">메모</th>
              </tr>
            </thead>
            <tbody>
              {vendors.length > 0 ? (
                vendors.map((vendor) => (
                  <tr key={vendor.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3 align-top">
                      <p className="truncate font-medium">{vendor.name}</p>
                    </td>
                    <td className="px-4 py-3 align-top">{vendor.category}</td>
                    <td className="px-4 py-3 align-top">
                      {vendor.phone ?? '-'}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="truncate">{vendor.address ?? '-'}</p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      {vendor.memo ? (
                        <p className="text-muted-foreground line-clamp-2 text-xs">
                          {vendor.memo}
                        </p>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    className="text-muted-foreground px-4 py-10 text-center"
                    colSpan={5}
                  >
                    아직 등록된 업체가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}

function SetupNotice({ message }: { message: string }) {
  return (
    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
      {message}
    </div>
  );
}
