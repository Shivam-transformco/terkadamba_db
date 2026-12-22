import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDevoteesApi,
  getDevoteeApi,
  createDevoteeApi,
  updateDevoteeApi,
  deleteDevoteeApi,
  type DevoteeQueryParams,
} from '@/api/devotee.api';
import type { Devotee } from '@/types/devotee';

export function useDevotees(params: DevoteeQueryParams = {}) {
  return useQuery({
    queryKey: ['devotees', params],
    queryFn: () => getDevoteesApi(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useDevotee(id: string | undefined) {
  return useQuery({
    queryKey: ['devotee', id],
    queryFn: () => getDevoteeApi(id!),
    enabled: !!id,
  });
}

export function useCreateDevotee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (devotee: Partial<Devotee>) => createDevoteeApi(devotee),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devotees'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useUpdateDevotee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Devotee> }) => updateDevoteeApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devotees'] });
      queryClient.invalidateQueries({ queryKey: ['devotee'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}

export function useDeleteDevotee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteDevoteeApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devotees'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}
