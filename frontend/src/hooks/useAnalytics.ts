import { useQuery } from '@tanstack/react-query';
import {
  getOverviewApi,
  getDonationsApi,
  getChantingApi,
  getLocationApi,
  getOccupationApi,
  getConnectionApi,
  getConnectedSinceApi,
} from '@/api/analytics.api';

export function useOverview() {
  return useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: getOverviewApi,
    staleTime: 2 * 60 * 1000,
  });
}

export function useDonations() {
  return useQuery({
    queryKey: ['analytics', 'donations'],
    queryFn: getDonationsApi,
    staleTime: 2 * 60 * 1000,
  });
}

export function useChanting() {
  return useQuery({
    queryKey: ['analytics', 'chanting'],
    queryFn: getChantingApi,
    staleTime: 2 * 60 * 1000,
  });
}

export function useLocation() {
  return useQuery({
    queryKey: ['analytics', 'location'],
    queryFn: getLocationApi,
    staleTime: 2 * 60 * 1000,
  });
}

export function useOccupation() {
  return useQuery({
    queryKey: ['analytics', 'occupation'],
    queryFn: getOccupationApi,
    staleTime: 2 * 60 * 1000,
  });
}

export function useConnection() {
  return useQuery({
    queryKey: ['analytics', 'connection'],
    queryFn: getConnectionApi,
    staleTime: 2 * 60 * 1000,
  });
}

export function useConnectedSince() {
  return useQuery({
    queryKey: ['analytics', 'connected-since'],
    queryFn: getConnectedSinceApi,
    staleTime: 2 * 60 * 1000,
  });
}
