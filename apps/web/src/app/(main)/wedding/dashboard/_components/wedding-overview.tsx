import type { WeddingDashboardData } from '@repo/api/wedding/dashboard/types';
import { formatReadableDate } from '@repo/api/wedding/shared/date';
import { Badge } from '@repo/ui/components/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';

export function WeddingOverview({ data }: { data: WeddingDashboardData }) {
  const { weddingDate, weddingDday } = data;

  return (
    <Card data-slot="wedding-overview">
      <CardHeader>
        <CardTitle>우리의 결혼식</CardTitle>
        <CardDescription>{formatReadableDate(weddingDate)}</CardDescription>
      </CardHeader>
      <CardContent>
        {weddingDday !== null ? (
          <Badge variant="secondary">
            {weddingDday === 0
              ? 'D-Day'
              : weddingDday > 0
                ? `D-${weddingDday}`
                : `D+${Math.abs(weddingDday)}`}
          </Badge>
        ) : null}
      </CardContent>
    </Card>
  );
}
