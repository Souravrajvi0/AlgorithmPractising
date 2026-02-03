import { useEffect, useRef, useState, useMemo } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, RotateCcw, BarChart3, Eye, EyeOff, PanelRightClose, PanelRightOpen, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TypingDisplay } from '@/components/TypingDisplay';
import { BlindModeDisplay } from '@/components/BlindModeDisplay';
import { StatsDisplay } from '@/components/StatsDisplay';
import { CategoryBadge } from '@/components/CategoryBadge';
import { CodeQualityPanel } from '@/components/CodeQualityPanel';
import { PracticeChecklist } from '@/components/PracticeChecklist';
import { FormattingScoreDisplay } from '@/components/FormattingScoreDisplay';
import { MistakeSummary } from '@/components/MistakeSummary';
import { StruggleAnalysis } from '@/components/StruggleAnalysis';
import { useTypingSession } from '@/hooks/useTypingSession';
import { useAlgorithm } from '@/hooks/useAlgorithms';
import { useCreateSession } from '@/hooks/useSessions';
import { cleanCppCode } from '@/lib/cppValidator';
import { validateRealTime, validateCodeQuality, generateSuggestions } from '@/lib/codeQualityValidator';
import { calculateSRScore, calculateNextReview } from '@/lib/spacedRepetition';
import type { PracticeMode, SessionMistakeHistory } from '@/types';

const Practice = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isFromDaily = searchParams.get('mode') === 'daily';
  const containerRef = useRef<HTMLDivElement>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [mode, setMode] = useState<PracticeMode>('visible');
  const [showChecklist, setShowChecklist] = useState(true);
  const [showQualityPanel, setShowQualityPanel] = useState(true);

  const { data: algorithm, isLoading: algorithmLoading } = useAlgorithm(id);
  const createSession = useCreateSession();
  const cleanedCode = algorithm ? cleanCppCode(algorithm.code) : '';

  const {
    currentIndex,
    typedChars,
    isStarted,
    isCompleted,
    handleKeyPress,
    reset,
    getStats,
    analyzeMistakes,
    analyzeBlindMode,
    getPauseInfos,
    getEventSummary,
  } = useTypingSession(cleanedCode);

  // Real-time quality violations
  const typedText = useMemo(() => 
    typedChars.map(tc => tc.actual).join(''),
    [typedChars]
  );
  
  const realTimeViolations = useMemo(() => 
    isStarted && !isCompleted ? validateRealTime(typedText, cleanedCode) : [],
    [typedText, cleanedCode, isStarted, isCompleted]
  );

  // Final quality score (on completion)
  const finalQualityResult = useMemo(() => 
    isCompleted ? validateCodeQuality(typedText) : null,
    [typedText, isCompleted]
  );

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  // Hide checklist once started
  useEffect(() => {
    if (isStarted) {
      setShowChecklist(false);
    }
  }, [isStarted]);

  useEffect(() => {
    if (isCompleted && algorithm && !sessionId) {
      const stats = getStats();
      const mistakes = analyzeMistakes();
      const blindAnalysis = mode === 'blind' ? analyzeBlindMode() : undefined;
      const pauseInfos = getPauseInfos();
      const eventSummary = getEventSummary();
      
      // Build mistake history for storage
      const wrongCharacters: Record<string, number> = {};
      mistakes.characterMistakes.forEach(m => {
        wrongCharacters[m.char] = m.count;
      });
      
      const wrongKeywords: Record<string, number> = {};
      mistakes.keywordMistakes.forEach(m => {
        wrongKeywords[m.keyword] = m.count;
      });
      
      const lineMistakes: Record<number, string> = {};
      mistakes.lineMistakes.forEach(m => {
        lineMistakes[m.lineNumber] = `${m.errorCount} errors`;
      });
      
      const pausePoints: Record<number, number> = {};
      pauseInfos.forEach(p => {
        pausePoints[p.position] = p.durationMs;
      });
      
      const formattingScore = finalQualityResult?.score || {
        spacing: 100,
        indentation: 100,
        bracesStyle: 100,
        capitalization: 100,
        namingConventions: 100,
        overall: 100,
      };
      
      const suggestions = finalQualityResult 
        ? generateSuggestions(finalQualityResult.violations)
        : [];
      
      const mistakeHistory: SessionMistakeHistory = {
        date: Date.now(),
        wrongCharacters,
        wrongKeywords,
        lineMistakes,
        pausePoints,
        formattingScore,
        suggestions,
      };
      
      const totalMistakes = mistakes.characterMistakes.reduce((sum, m) => sum + m.count, 0);
      
      // Calculate spaced repetition score
      const avgWpm = algorithm.lastScore !== null ? stats.netWpm : stats.netWpm;
      const srScore = calculateSRScore(stats.accuracy, stats.netWpm, avgWpm, totalMistakes);
      
      // Calculate next review using SR algorithm
      const srData = calculateNextReview(
        {
          easeFactor: algorithm.easeFactor || 2.5,
          interval: algorithm.interval || 0,
          repetitions: algorithm.repetitions || 0,
        },
        srScore
      );

      const sessionData = {
        algorithmId: parseInt(algorithm.id),
        algorithmName: algorithm.name,
        mode,
        rawWpm: stats.rawWpm,
        netWpm: stats.netWpm,
        cpm: stats.cpm,
        accuracy: stats.accuracy,
        timeMs: stats.elapsedMs,
        totalChars: stats.totalChars,
        correctChars: stats.correctChars,
        mistakes,
        blindAnalysis: blindAnalysis || null,
        formattingScore,
        pausePositions: stats.pausePositions,
        pauseInfos: pauseInfos,
        longestPauseMs: stats.longestPauseMs,
        mistakeHistory,
        eventSummary: eventSummary || null,
        srScore,
      };

      createSession.mutate(sessionData, {
        onSuccess: async (session) => {
          setSessionId(session.id);
          
          // Update algorithm's spaced repetition data
          try {
            await fetch(`/api/algorithms/${algorithm.id}/review`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                easeFactor: srData.easeFactor,
                interval: srData.interval,
                repetitions: srData.repetitions,
                nextReviewAt: srData.nextReviewAt.toISOString(),
                lastScore: srScore,
              }),
            });
          } catch (error) {
            console.error('Failed to update SR data:', error);
          }
          
          // Update daily practice completion if from daily mode
          if (isFromDaily) {
            try {
              const todayStr = new Date().toISOString().split('T')[0];
              const statsRes = await fetch('/api/stats');
              const currentStats = await statsRes.json();
              
              const todayCompleted = currentStats.todayDate === todayStr 
                ? (currentStats.todayCompleted || 0) + 1 
                : 1;
              
              await fetch('/api/stats', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  todayCompleted,
                  todayDate: todayStr,
                }),
              });
            } catch (error) {
              console.error('Failed to update daily stats:', error);
            }
          }
        },
      });
    }
  }, [isCompleted, algorithm, sessionId, mode, getStats, analyzeMistakes, analyzeBlindMode, getPauseInfos, getEventSummary, finalQualityResult, createSession]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();
    }
    handleKeyPress(e.key);
  };

  const handleReset = () => {
    reset();
    setSessionId(null);
    setShowChecklist(true);
    containerRef.current?.focus();
  };

  const handleModeToggle = () => {
    if (!isStarted) {
      setMode(prev => prev === 'visible' ? 'blind' : 'visible');
    }
  };

  if (algorithmLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!algorithm) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-semibold text-foreground mb-4">Algorithm not found</h2>
        <Link to="/library">
          <Button variant="outline">Back to Library</Button>
        </Link>
      </div>
    );
  }

  const stats = getStats();
  const pauseInfos = getPauseInfos();
  const mistakes = isCompleted ? analyzeMistakes() : null;
  const blindAnalysis = isCompleted && mode === 'blind' ? analyzeBlindMode() : undefined;
  const eventSummary = isCompleted ? getEventSummary() : undefined;
  const suggestions = finalQualityResult ? generateSuggestions(finalQualityResult.violations) : [];

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="container mx-auto px-4 py-8 outline-none animate-fade-in"
    >
      <div className="flex gap-4">
        {/* Main Content */}
        <div className={showQualityPanel ? 'flex-1 max-w-4xl' : 'flex-1 max-w-5xl mx-auto'}>
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <Link to="/library">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Library
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-semibold text-foreground">{algorithm.name}</h1>
                <CategoryBadge category={algorithm.category} className="mt-1" />
              </div>
            </div>
            <div className="flex gap-2">
              {/* Quality Panel Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowQualityPanel(!showQualityPanel)}
                className="gap-2"
                title={showQualityPanel ? "Hide quality panel" : "Show quality panel"}
              >
                {showQualityPanel ? (
                  <PanelRightClose className="w-4 h-4" />
                ) : (
                  <PanelRightOpen className="w-4 h-4" />
                )}
              </Button>
              {/* Mode Toggle */}
              <Button 
                variant={mode === 'visible' ? 'outline' : 'default'} 
                size="sm" 
                onClick={handleModeToggle}
                disabled={isStarted}
                className="gap-2"
                title={isStarted ? "Cannot change mode after starting" : "Toggle practice mode"}
              >
                {mode === 'visible' ? (
                  <>
                    <Eye className="w-4 h-4" />
                    Show Code
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    Blind Mode
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleReset} className="gap-2">
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
              {sessionId && (
                <Link to={`/analysis/${sessionId}`}>
                  <Button size="sm" className="gap-2">
                    <BarChart3 className="w-4 h-4" />
                    View Analysis
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Practice Checklist (before starting) */}
          {!isStarted && showChecklist && (
            <PracticeChecklist onDismiss={() => setShowChecklist(false)} />
          )}


          {/* Stats */}
          <div className="mb-6">
            <StatsDisplay
              rawWpm={stats.rawWpm}
              netWpm={stats.netWpm}
              cpm={stats.cpm}
              accuracy={stats.accuracy}
              elapsedMs={stats.elapsedMs}
              isStarted={isStarted}
              isCompleted={isCompleted}
              mode={mode}
            />
          </div>

          {/* Typing Area */}
          {isCompleted ? (
            <div className="space-y-6">
              {/* Completion Header */}
              <div className="text-center py-8 glass-card">
                <h2 className="text-3xl font-bold text-gradient-primary mb-4">
                  {mode === 'blind' ? '🧠 Memory Complete!' : 'Completed!'}
                </h2>
                <p className="text-lg text-muted-foreground mb-2">
                  You typed {stats.correctChars} characters correctly at{' '}
                  <span className="text-primary font-semibold">{stats.netWpm} WPM</span> with{' '}
                  <span className="text-accent font-semibold">{stats.accuracy}% accuracy</span>
                </p>
                <p className="text-muted-foreground mb-4">
                  Time: {Math.floor(stats.elapsedMs / 1000)}s
                  {stats.longestPauseMs > 0 && (
                    <> | Longest pause: {(stats.longestPauseMs / 1000).toFixed(1)}s</>
                  )}
                </p>
                <div className="flex justify-center gap-3">
                  <Button variant="outline" onClick={handleReset} className="gap-2">
                    <RotateCcw className="w-4 h-4" />
                    Try Again
                  </Button>
                  {sessionId && (
                    <Link to={`/analysis/${sessionId}`}>
                      <Button className="gap-2">
                        <BarChart3 className="w-4 h-4" />
                        View Detailed Analysis
                      </Button>
                    </Link>
                  )}
                </div>
              </div>

              {/* Formatting Score */}
              {finalQualityResult && (
                <FormattingScoreDisplay score={finalQualityResult.score} />
              )}

              {/* Struggle Analysis (Event-Level) */}
              {eventSummary && eventSummary.rawMistakesTotal > 0 && (
                <StruggleAnalysis
                  eventSummary={eventSummary}
                  algorithmName={algorithm.name}
                />
              )}

              {/* Mistake Summary */}
              {mistakes && (
                <MistakeSummary
                  algorithmName={algorithm.name}
                  mistakes={mistakes}
                  blindAnalysis={blindAnalysis}
                  pauseInfos={pauseInfos}
                  suggestions={suggestions}
                  eventSummary={eventSummary}
                />
              )}
            </div>
          ) : (
            <>
              {mode === 'visible' ? (
                <TypingDisplay
                  targetText={cleanedCode}
                  currentIndex={currentIndex}
                  typedChars={typedChars}
                />
              ) : (
                <BlindModeDisplay
                  algorithmName={algorithm.name}
                  currentIndex={currentIndex}
                  typedChars={typedChars}
                  totalChars={cleanedCode.length}
                  isStarted={isStarted}
                />
              )}
              {!isStarted && (
                <p className="text-center text-muted-foreground mt-4 animate-pulse">
                  {mode === 'blind' 
                    ? 'Type from memory... Start typing to begin!'
                    : 'Click here and start typing to begin...'}
                </p>
              )}
            </>
          )}

          {/* Progress */}
          {!isCompleted && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Progress</span>
                <span>{Math.round((currentIndex / cleanedCode.length) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-100"
                  style={{ width: `${(currentIndex / cleanedCode.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Quality Panel (Right Side) */}
        {showQualityPanel && !isCompleted && (
          <div className="w-64 flex-shrink-0 hidden lg:block">
            <CodeQualityPanel
              violations={realTimeViolations}
              isCollapsed={false}
              onToggleCollapse={() => setShowQualityPanel(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Practice;
