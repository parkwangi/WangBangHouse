import { household } from '../../_components/household';

export const scheduleOwners = {
  shared: { label: '공동', style: 'bg-pink-100 text-pink-900' },
  wang: { label: household.wang.name, style: 'bg-blue-100 text-blue-900' },
  yena: { label: household.yena.name, style: 'bg-yellow-100 text-yellow-950' },
};
export const ownerOrder = ['shared', 'wang', 'yena'] as const;
