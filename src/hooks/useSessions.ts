import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, Session } from '@/lib/api';
import type { TypingSession, PracticeMode } from '@/types';

function convertToFrontend(session: Session): TypingSession {
  return {
    id: String(session.id),
    algorithmId: String(session.algorithmId),
    algorithmName: session.algorithmName,
    mode: session.mode as PracticeMode,
    rawWpm: session.rawWpm,
    netWpm: session.netWpm,
    cpm: session.cpm,
    accuracy: session.accuracy,
    timeMs: session.timeMs,
    totalChars: session.totalChars,
    correctChars: session.correctChars,
    mistakes: session.mistakes,
    blindAnalysis: session.blindAnalysis,
    formattingScore: session.formattingScore,
    pausePositions: session.pausePositions || [],
    pauseInfos: session.pauseInfos,
    longestPauseMs: session.longestPauseMs,
    mistakeHistory: session.mistakeHistory,
    eventSummary: session.eventSummary,
    completedAt: new Date(session.completedAt).getTime(),
  };
}

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      const sessions = await api.sessions.list();
      return sessions.map(convertToFrontend);
    },
  });
}

export function useSession(id: string | undefined) {
  return useQuery({
    queryKey: ['sessions', id],
    queryFn: async () => {
      if (!id) return null;
      const session = await api.sessions.get(parseInt(id));
      return convertToFrontend(session);
    },
    enabled: !!id,
  });
}

export function useAlgorithmSessions(algorithmId: string | undefined) {
  return useQuery({
    queryKey: ['algorithms', algorithmId, 'sessions'],
    queryFn: async () => {
      if (!algorithmId) return [];
      const sessions = await api.algorithms.sessions(parseInt(algorithmId));
      return sessions.map(convertToFrontend);
    },
    enabled: !!algorithmId,
  });
}

interface CreateSessionData {
  algorithmId: number;
  algorithmName: string;
  mode: string;
  rawWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  timeMs: number;
  totalChars: number;
  correctChars: number;
  mistakes: any;
  blindAnalysis: any;
  formattingScore: any;
  pausePositions: number[];
  pauseInfos: any;
  longestPauseMs: number;
  mistakeHistory: any;
  eventSummary: any;
  srScore?: number;
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (session: CreateSessionData) => {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(session),
      });
      if (!res.ok) throw new Error('Failed to create session');
      return res.json() as Promise<Session>;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['algorithms', String(variables.algorithmId), 'sessions'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}
