import 'server-only';

import { getWeddingDashboardData } from '@repo/repositories/wedding/dashboard';

export function getWeddingDashboardPageData() {
  return getWeddingDashboardData();
}
