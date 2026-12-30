'use client';

import { createContext, useContext } from 'react';

import { defaultSettings } from '@repo/api/household/settings';

export const HouseholdContext = createContext(defaultSettings);
export function useHousehold() {
  return useContext(HouseholdContext);
}
