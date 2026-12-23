import { useQuery } from '@tanstack/react-query';
import { getUpcomingEventsApi, lookupDateApi, getMonthlySummaryApi } from '@/api/events.api';

export function useUpcomingEvents(period: string) {
  return useQuery({
    queryKey: ['events', 'upcoming', period],
    queryFn: () => getUpcomingEventsApi(period),
    staleTime: 5 * 60 * 1000,
  });
}

export function useDateLookup(month: number, day: number, enabled = true) {
  return useQuery({
    queryKey: ['events', 'lookup', month, day],
    queryFn: () => lookupDateApi(month, day),
    enabled: enabled && month > 0 && day > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useMonthlySummary(month: number) {
  return useQuery({
    queryKey: ['events', 'monthly', month],
    queryFn: () => getMonthlySummaryApi(month),
    staleTime: 5 * 60 * 1000,
  });
}
