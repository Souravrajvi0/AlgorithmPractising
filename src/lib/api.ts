const API_BASE = "";

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  
  if (response.status === 204) {
    return undefined as T;
  }
  
  return response.json();
}

export interface Algorithm {
  id: number;
  name: string;
  category: string;
  code: string;
  difficulty: string | null;
  timeComplexity: string | null;
  spaceComplexity: string | null;
  createdAt: string;
  nextReviewAt: string | null;
  easeFactor: number | null;
  interval: number | null;
  repetitions: number | null;
  lastScore: number | null;
}

export interface Session {
  id: number;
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
  blindAnalysis?: any;
  formattingScore?: any;
  pausePositions: number[];
  pauseInfos?: any[];
  longestPauseMs: number;
  mistakeHistory?: any;
  eventSummary?: any;
  completedAt: string;
}

export interface Achievement {
  id: number;
  type: string;
  name: string;
  description: string;
  unlockedAt: string;
}

export interface UserStats {
  id: number;
  totalSessions: number;
  totalPracticeTimeMs: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  preferences: any;
  dailyGoal: number | null;
  todayCompleted: number | null;
  todayDate: string | null;
}

export const api = {
  algorithms: {
    list: () => apiRequest<Algorithm[]>("/api/algorithms"),
    get: (id: number) => apiRequest<Algorithm>(`/api/algorithms/${id}`),
    create: (data: { name: string; category: string; code: string; difficulty?: string; timeComplexity?: string; spaceComplexity?: string }) =>
      apiRequest<Algorithm>("/api/algorithms", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: number, data: Partial<{ name: string; category: string; code: string; difficulty?: string; timeComplexity?: string; spaceComplexity?: string }>) =>
      apiRequest<Algorithm>(`/api/algorithms/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      apiRequest<void>(`/api/algorithms/${id}`, { method: "DELETE" }),
    sessions: (id: number) => apiRequest<Session[]>(`/api/algorithms/${id}/sessions`),
  },
  
  sessions: {
    list: () => apiRequest<Session[]>("/api/sessions"),
    get: (id: number) => apiRequest<Session>(`/api/sessions/${id}`),
    create: (data: Omit<Session, "id" | "completedAt">) =>
      apiRequest<Session>("/api/sessions", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
  
  achievements: {
    list: () => apiRequest<Achievement[]>("/api/achievements"),
    create: (data: { type: string; name: string; description: string }) =>
      apiRequest<Achievement>("/api/achievements", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
  
  stats: {
    get: () => apiRequest<UserStats>("/api/stats"),
    update: (data: Partial<UserStats>) =>
      apiRequest<UserStats>("/api/stats", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  },
};
