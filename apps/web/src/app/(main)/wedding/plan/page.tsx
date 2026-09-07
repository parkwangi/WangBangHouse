import { notFound } from 'next/navigation';

import { getWeddingPlanPageData } from '~/application/wedding/plan';
import { WeddingPlanCalendarPage } from './_components/calendar-page';

export const dynamic = 'force-dynamic';

export default async function WeddingPlanPage() {
  const currentYear = new Date().getFullYear();
  const data = await getWeddingPlanPageData(currentYear).catch(() =>
    notFound(),
  );

  return (
    <WeddingPlanCalendarPage tasks={data.tasks} holidays={data.holidays} />
  );
}
