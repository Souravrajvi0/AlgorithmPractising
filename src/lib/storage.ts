import type { Algorithm, TypingSession, AlgorithmStats, ModeStats, PracticeMode } from '@/types';

const ALGORITHMS_KEY = 'codetype_algorithms';
const SESSIONS_KEY = 'codetype_sessions';

// Algorithms
export function getAlgorithms(): Algorithm[] {
  const data = localStorage.getItem(ALGORITHMS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveAlgorithm(algorithm: Algorithm): void {
  const algorithms = getAlgorithms();
  algorithms.push(algorithm);
  localStorage.setItem(ALGORITHMS_KEY, JSON.stringify(algorithms));
}

export function updateAlgorithm(algorithm: Algorithm): void {
  const algorithms = getAlgorithms();
  const index = algorithms.findIndex(a => a.id === algorithm.id);
  if (index !== -1) {
    algorithms[index] = algorithm;
    localStorage.setItem(ALGORITHMS_KEY, JSON.stringify(algorithms));
  }
}

export function deleteAlgorithm(id: string): void {
  const algorithms = getAlgorithms().filter(a => a.id !== id);
  localStorage.setItem(ALGORITHMS_KEY, JSON.stringify(algorithms));
  // Also delete related sessions
  const sessions = getSessions().filter(s => s.algorithmId !== id);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getAlgorithmById(id: string): Algorithm | undefined {
  return getAlgorithms().find(a => a.id === id);
}

// Sessions
export function getSessions(): TypingSession[] {
  const data = localStorage.getItem(SESSIONS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveSession(session: TypingSession): void {
  const sessions = getSessions();
  sessions.push(session);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function getSessionById(id: string): TypingSession | undefined {
  return getSessions().find(s => s.id === id);
}

export function getSessionsForAlgorithm(algorithmId: string): TypingSession[] {
  return getSessions()
    .filter(s => s.algorithmId === algorithmId)
    .sort((a, b) => b.completedAt - a.completedAt);
}

export function getSessionsForAlgorithmByMode(algorithmId: string, mode: PracticeMode): TypingSession[] {
  return getSessions()
    .filter(s => s.algorithmId === algorithmId && s.mode === mode)
    .sort((a, b) => b.completedAt - a.completedAt);
}

function calculateModeStats(sessions: TypingSession[]): ModeStats {
  if (sessions.length === 0) {
    return {
      lastWpm: 0,
      bestWpm: 0,
      avgWpm: 0,
      lastAccuracy: 0,
      bestAccuracy: 0,
      avgAccuracy: 0,
      attempts: 0,
    };
  }

  const sortedByDate = [...sessions].sort((a, b) => b.completedAt - a.completedAt);
  const lastSession = sortedByDate[0];
  
  const totalWpm = sessions.reduce((sum, s) => sum + s.netWpm, 0);
  const totalAccuracy = sessions.reduce((sum, s) => sum + s.accuracy, 0);
  const bestWpm = Math.max(...sessions.map(s => s.netWpm));
  const bestAccuracy = Math.max(...sessions.map(s => s.accuracy));

  return {
    lastWpm: lastSession.netWpm,
    bestWpm,
    avgWpm: Math.round(totalWpm / sessions.length),
    lastAccuracy: lastSession.accuracy,
    bestAccuracy,
    avgAccuracy: Math.round(totalAccuracy / sessions.length),
    attempts: sessions.length,
  };
}

function calculateNextPractice(sessions: TypingSession[]): { date: number | null; reason: string } {
  if (sessions.length === 0) {
    return { date: null, reason: 'No sessions yet' };
  }

  const sortedByDate = [...sessions].sort((a, b) => b.completedAt - a.completedAt);
  const lastSession = sortedByDate[0];
  const lastDate = lastSession.completedAt;
  
  // Get visible and blind sessions
  const visibleSessions = sessions.filter(s => s.mode === 'visible');
  const blindSessions = sessions.filter(s => s.mode === 'blind');
  
  const lastVisibleAccuracy = visibleSessions.length > 0 
    ? visibleSessions.sort((a, b) => b.completedAt - a.completedAt)[0].accuracy 
    : 100;
  const lastBlindAccuracy = blindSessions.length > 0 
    ? blindSessions.sort((a, b) => b.completedAt - a.completedAt)[0].accuracy 
    : 100;

  const DAY = 24 * 60 * 60 * 1000;
  
  // Check for low blind accuracy - practice today
  if (blindSessions.length > 0 && lastBlindAccuracy < 75) {
    return { date: Date.now(), reason: 'Blind mode accuracy below 75%' };
  }
  
  // Check for low visible accuracy - practice in 1 day
  if (visibleSessions.length > 0 && lastVisibleAccuracy < 90) {
    return { date: lastDate + DAY, reason: 'Visible mode accuracy below 90%' };
  }
  
  // Check for improvement (accuracy improved in last 3 sessions)
  const recentSessions = sortedByDate.slice(0, 5);
  const isImproving = recentSessions.length >= 2 && 
    recentSessions[0].accuracy >= recentSessions[recentSessions.length - 1].accuracy;
  
  if (isImproving) {
    // If stable for 5+ sessions with good accuracy
    if (sessions.length >= 5 && lastVisibleAccuracy >= 95 && lastBlindAccuracy >= 85) {
      return { date: lastDate + 7 * DAY, reason: 'Great progress! Review in 1 week' };
    }
    return { date: lastDate + 3 * DAY, reason: 'Accuracy improving! Practice in 3 days' };
  }
  
  // Default: practice in 2 days
  return { date: lastDate + 2 * DAY, reason: 'Regular practice interval' };
}

// Stats
export function getAlgorithmStats(algorithmId: string): AlgorithmStats {
  const sessions = getSessionsForAlgorithm(algorithmId);
  
  const visibleSessions = sessions.filter(s => s.mode === 'visible' || !s.mode);
  const blindSessions = sessions.filter(s => s.mode === 'blind');
  
  const visibleStats = calculateModeStats(visibleSessions);
  const blindStats = calculateModeStats(blindSessions);
  
  // Calculate mistake heatmap from all sessions
  const charMistakes: Record<string, number> = {};
  sessions.forEach(session => {
    session.mistakes.characterMistakes.forEach(m => {
      charMistakes[m.char] = (charMistakes[m.char] || 0) + m.count;
    });
  });
  const mistakeHeatmap = Object.entries(charMistakes)
    .map(([char, count]) => ({ char, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  
  const lastPracticed = sessions.length > 0 
    ? Math.max(...sessions.map(s => s.completedAt)) 
    : null;
  
  const { date: nextRecommendedPractice, reason: recommendationReason } = calculateNextPractice(sessions);
  
  if (sessions.length === 0) {
    return {
      totalAttempts: 0,
      averageAccuracy: 0,
      averageWpm: 0,
      bestWpm: 0,
      visibleStats,
      blindStats,
      lastPracticed,
      nextRecommendedPractice,
      recommendationReason,
      mistakeHeatmap,
      sessions: [],
    };
  }

  const totalAccuracy = sessions.reduce((sum, s) => sum + s.accuracy, 0);
  const totalWpm = sessions.reduce((sum, s) => sum + s.netWpm, 0);
  const bestWpm = Math.max(...sessions.map(s => s.netWpm));

  return {
    totalAttempts: sessions.length,
    averageAccuracy: Math.round(totalAccuracy / sessions.length),
    averageWpm: Math.round(totalWpm / sessions.length),
    bestWpm,
    visibleStats,
    blindStats,
    lastPracticed,
    nextRecommendedPractice,
    recommendationReason,
    mistakeHeatmap,
    sessions,
  };
}

// Get algorithms with their next practice recommendations
export function getAlgorithmsWithRecommendations(): Array<{
  algorithm: Algorithm;
  stats: AlgorithmStats;
  daysUntilPractice: number | null;
  urgency: 'due' | 'soon' | 'later' | 'none';
}> {
  const algorithms = getAlgorithms();
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  
  return algorithms.map(algorithm => {
    const stats = getAlgorithmStats(algorithm.id);
    let daysUntilPractice: number | null = null;
    let urgency: 'due' | 'soon' | 'later' | 'none' = 'none';
    
    if (stats.nextRecommendedPractice) {
      const diff = stats.nextRecommendedPractice - now;
      daysUntilPractice = Math.ceil(diff / DAY);
      
      if (daysUntilPractice <= 0) {
        urgency = 'due';
        daysUntilPractice = 0;
      } else if (daysUntilPractice <= 1) {
        urgency = 'soon';
      } else {
        urgency = 'later';
      }
    }
    
    return { algorithm, stats, daysUntilPractice, urgency };
  }).sort((a, b) => {
    // Sort by urgency: due first, then soon, then later, then none
    const urgencyOrder = { due: 0, soon: 1, later: 2, none: 3 };
    return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
  });
}

// Global mistake stats
export function getGlobalMistakeStats(): { char: string; count: number }[] {
  const sessions = getSessions();
  const charMistakes: Record<string, number> = {};

  sessions.forEach(session => {
    session.mistakes.characterMistakes.forEach(m => {
      charMistakes[m.char] = (charMistakes[m.char] || 0) + m.count;
    });
  });

  return Object.entries(charMistakes)
    .map(([char, count]) => ({ char, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
