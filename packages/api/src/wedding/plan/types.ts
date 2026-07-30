export interface WeddingScheduleItem {
  id: string;
  title: string;
  category: string;
  scheduledDate: string | null;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
}
