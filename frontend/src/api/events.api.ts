import api from './axios';
import type { ApiResponse } from '@/types/api';

export interface EventDevotee {
  _id: string;
  firstName: string;
  lastName?: string;
  spiritualName?: string;
  phone: string;
  email?: string;
  type: 'birthday' | 'anniversary' | 'spouse_birthday';
  age?: number;
  years?: number;
  eventDate: string;
  dateOfBirth?: string;
  anniversary?: string;
  spouseDOB?: string;
  relation?: string;
  devoteeName?: string;
  _month: number;
  _day: number;
  currentAddress?: { street?: string; city?: string; state?: string };
  tags?: string[];
}

export interface EventsData {
  period?: string;
  month?: number;
  day?: number;
  birthdays: EventDevotee[];
  anniversaries: EventDevotee[];
  spouseBirthdays: EventDevotee[];
  totalBirthdays: number;
  totalAnniversaries: number;
  totalSpouseBirthdays: number;
}

export const getUpcomingEventsApi = async (period: string) => {
  const { data } = await api.get<ApiResponse<EventsData>>('/events/upcoming', { params: { period } });
  return data;
};

export const lookupDateApi = async (month: number, day: number) => {
  const { data } = await api.get<ApiResponse<EventsData>>('/events/lookup', { params: { month, day } });
  return data;
};

export const getMonthlySummaryApi = async (month: number) => {
  const { data } = await api.get<ApiResponse<EventsData>>('/events/monthly-summary', { params: { month } });
  return data;
};
