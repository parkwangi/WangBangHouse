import { weddingPlanApi } from "@/api/server/plan";
import { weddingPlanQueryOptions } from "@/queries/server/plan";

import { WeddingPlanCalendarPage } from "./_components/calendar-page";

import { mapKoreanHolidays } from "./_utils/holidays";
import { notFound } from "next/navigation";

export default async function WeddingPlanPage() {
  const currentYear = new Date().getFullYear();
  const [planResult, holidaysResult] = await Promise.allSettled([
    weddingPlanQueryOptions.data().queryFn(),
    weddingPlanApi.getKoreanHolidays(currentYear),
  ]);

  if (planResult.status === "rejected") {
    return notFound();
  }

  const holidays =
    holidaysResult.status === "fulfilled"
      ? mapKoreanHolidays(holidaysResult.value)
      : [];

  return (
    <WeddingPlanCalendarPage
      tasks={planResult.value.tasks}
      holidays={holidays}
    />
  );
}
