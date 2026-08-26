export interface HouseholdScheduleItem {
  id: string;
  scheduledOn: string;
  startTime: string | null;
  endTime: string | null;
  category: string;
  title: string;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HouseholdCalendarPageData {
  month: string;
  items: HouseholdScheduleItem[];
  categoryOptions: string[];
}
