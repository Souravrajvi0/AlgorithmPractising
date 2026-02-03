import { useQuery } from '@tanstack/react-query';
import { api, UserStats } from '@/lib/api';

export function useUserStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => api.stats.get(),
  });
}

export function useAchievements() {
  return useQuery({
    queryKey: ['achievements'],
    queryFn: () => api.achievements.list(),
  });
}
