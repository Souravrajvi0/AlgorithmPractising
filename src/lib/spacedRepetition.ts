// SM-2 Spaced Repetition Algorithm
// Score: 0-5 (0=blackout, 1=incorrect, 2=hard, 3=good, 4=easy, 5=perfect)

export interface SRData {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewAt: Date;
}

export function calculateSRScore(
  accuracy: number,
  wpm: number,
  avgWpmForAlgo: number,
  mistakes: number
): number {
  // Calculate performance score (0-5)
  // Based on accuracy, speed relative to average, and mistakes
  
  let score = 0;
  
  // Accuracy factor (0-2.5 points)
  if (accuracy >= 98) score += 2.5;
  else if (accuracy >= 95) score += 2;
  else if (accuracy >= 90) score += 1.5;
  else if (accuracy >= 80) score += 1;
  else if (accuracy >= 70) score += 0.5;
  
  // Speed factor (0-1.5 points) - compare to your average
  const speedRatio = avgWpmForAlgo > 0 ? wpm / avgWpmForAlgo : 1;
  if (speedRatio >= 1.2) score += 1.5;
  else if (speedRatio >= 1.0) score += 1.25;
  else if (speedRatio >= 0.8) score += 1;
  else if (speedRatio >= 0.6) score += 0.5;
  
  // Mistake penalty (0-1 point reduction)
  if (mistakes === 0) score += 1;
  else if (mistakes <= 3) score += 0.5;
  else if (mistakes <= 10) score += 0;
  else score -= 0.5;
  
  return Math.max(0, Math.min(5, Math.round(score)));
}

export function calculateNextReview(
  currentData: Partial<SRData>,
  score: number
): SRData {
  let { easeFactor = 2.5, interval = 0, repetitions = 0 } = currentData;
  
  // SM-2 Algorithm
  if (score < 3) {
    // Failed - reset repetitions
    repetitions = 0;
    interval = 1; // Review again tomorrow
  } else {
    // Passed - increase interval
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 3;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetitions += 1;
  }
  
  // Update ease factor based on score
  // EF' = EF + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02))
  easeFactor = easeFactor + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
  easeFactor = Math.max(1.3, easeFactor); // Minimum ease factor
  
  // Calculate next review date
  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + interval);
  
  return {
    easeFactor,
    interval,
    repetitions,
    nextReviewAt,
  };
}

export function getDueAlgorithms<T extends { nextReviewAt: Date | string | null }>(
  algorithms: T[],
  limit: number = 3
): T[] {
  const now = new Date();
  
  // Get algorithms due for review (nextReviewAt <= now or null)
  const dueAlgos = algorithms.filter((algo) => {
    if (!algo.nextReviewAt) return true;
    const reviewDate = new Date(algo.nextReviewAt);
    return reviewDate <= now;
  });
  
  // Sort by nextReviewAt (oldest first, null first)
  dueAlgos.sort((a, b) => {
    if (!a.nextReviewAt) return -1;
    if (!b.nextReviewAt) return 1;
    return new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
  });
  
  return dueAlgos.slice(0, limit);
}

export function getScoreLabel(score: number): { label: string; color: string } {
  switch (score) {
    case 0: return { label: 'Blackout', color: 'text-red-500' };
    case 1: return { label: 'Failed', color: 'text-red-400' };
    case 2: return { label: 'Hard', color: 'text-orange-400' };
    case 3: return { label: 'Good', color: 'text-yellow-400' };
    case 4: return { label: 'Easy', color: 'text-green-400' };
    case 5: return { label: 'Perfect', color: 'text-emerald-400' };
    default: return { label: 'Unknown', color: 'text-muted-foreground' };
  }
}

export function formatInterval(days: number): string {
  if (days === 0) return 'New';
  if (days === 1) return '1 day';
  if (days < 7) return `${days} days`;
  if (days < 30) return `${Math.round(days / 7)} weeks`;
  if (days < 365) return `${Math.round(days / 30)} months`;
  return `${Math.round(days / 365)} years`;
}
