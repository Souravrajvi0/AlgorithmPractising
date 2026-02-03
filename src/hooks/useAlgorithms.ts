import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, Algorithm } from '@/lib/api';
import type { Algorithm as FrontendAlgorithm, Category } from '@/types';

function convertToFrontend(algo: Algorithm): FrontendAlgorithm & { 
  easeFactor: number | null;
  interval: number | null;
  repetitions: number | null;
  lastScore: number | null;
  nextReviewAt: string | null;
  difficulty: string | null;
  timeComplexity: string | null;
  spaceComplexity: string | null;
} {
  return {
    id: String(algo.id),
    name: algo.name,
    category: algo.category as Category,
    code: algo.code,
    createdAt: new Date(algo.createdAt).getTime(),
    easeFactor: algo.easeFactor,
    interval: algo.interval,
    repetitions: algo.repetitions,
    lastScore: algo.lastScore,
    nextReviewAt: algo.nextReviewAt,
    difficulty: algo.difficulty,
    timeComplexity: algo.timeComplexity,
    spaceComplexity: algo.spaceComplexity,
  };
}

export function useAlgorithms() {
  return useQuery({
    queryKey: ['algorithms'],
    queryFn: async () => {
      const algorithms = await api.algorithms.list();
      return algorithms.map(convertToFrontend);
    },
  });
}

export function useAlgorithm(id: string | undefined) {
  return useQuery({
    queryKey: ['algorithms', id],
    queryFn: async () => {
      if (!id) return null;
      const algorithm = await api.algorithms.get(parseInt(id));
      return convertToFrontend(algorithm);
    },
    enabled: !!id,
  });
}

export function useCreateAlgorithm() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { name: string; category: string; code: string; difficulty?: string }) => {
      const algorithm = await api.algorithms.create(data);
      return convertToFrontend(algorithm);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['algorithms'] });
    },
  });
}

export function useUpdateAlgorithm() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<{ name: string; category: string; code: string; difficulty?: string }> }) => {
      const algorithm = await api.algorithms.update(parseInt(id), data);
      return convertToFrontend(algorithm);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['algorithms'] });
    },
  });
}

export function useDeleteAlgorithm() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await api.algorithms.delete(parseInt(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['algorithms'] });
    },
  });
}
