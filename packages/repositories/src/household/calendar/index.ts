import path from 'node:path';

import { createFileCalendarRepository } from './file-repository';

const calendarFilePath = path.join(
  process.cwd(),
  'storage',
  'local',
  'household-calendar.json',
);

const householdCalendarRepository = createFileCalendarRepository({
  filePath: calendarFilePath,
});

export const {
  getPageData: getHouseholdCalendarPageData,
  getUpcoming: getUpcomingHouseholdSchedules,
  createItem: createHouseholdScheduleItem,
  updateItem: updateHouseholdScheduleItem,
  deleteItem: deleteHouseholdScheduleItem,
} = householdCalendarRepository;
