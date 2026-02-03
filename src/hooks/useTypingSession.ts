import { useState, useCallback, useEffect, useRef } from 'react';
import type { 
  MistakeAnalysis, LineMistake, CharacterMistake, KeywordMistake, 
  BlindModeAnalysis, TypingEvent, EventSummary, CategoryStats, 
  LineEventStats, ErrorCategory 
} from '@/types';

const CPP_KEYWORDS = [
  'int', 'void', 'char', 'bool', 'float', 'double', 'long', 'short', 'unsigned', 'signed',
  'if', 'else', 'while', 'for', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'return', 'class', 'struct', 'public', 'private', 'protected', 'virtual', 'override',
  'const', 'static', 'inline', 'template', 'typename', 'namespace', 'using', 'typedef',
  'new', 'delete', 'try', 'catch', 'throw', 'nullptr', 'true', 'false', 'auto',
  'vector', 'string', 'map', 'set', 'queue', 'stack', 'pair', 'array', 'list',
  'push_back', 'pop_back', 'begin', 'end', 'size', 'empty', 'insert', 'erase', 'find',
  'cout', 'cin', 'endl', 'include', 'iostream', 'algorithm', 'utility',
];

const OPERATORS = ['=', '+', '-', '*', '/', '%', '<', '>', '!', '&', '|', '^', '~'];
const BRACES = ['{', '}', '(', ')', '[', ']'];

export interface TypedChar {
  expected: string;
  actual: string;
  correct: boolean;
  timestamp: number;
  wasWrongInitially: boolean;
  corrected: boolean;
  errorCategory: ErrorCategory | null;
}

export interface PauseInfo {
  position: number;
  durationMs: number;
  lineNumber: number;
}

export interface TypingSessionState {
  currentIndex: number;
  typedChars: TypedChar[];
  isStarted: boolean;
  isCompleted: boolean;
  startTime: number | null;
  elapsedMs: number;
}

// Track initial typing attempts at each position
interface PositionAttempt {
  firstTypedChar: string;
  wasWrongInitially: boolean;
  corrected: boolean;
  correctedAt?: number;
  errorCategory: ErrorCategory | null;
}

function categorizeError(expected: string, typed: string, position: number, targetText: string): ErrorCategory | null {
  if (expected === typed) return null;
  
  // Check for spacing errors
  if (expected === ' ' || typed === ' ') {
    return 'spacing';
  }
  
  // Check for brace errors
  if (BRACES.includes(expected) || BRACES.includes(typed)) {
    return 'brace';
  }
  
  // Check for operator errors
  if (OPERATORS.includes(expected) || OPERATORS.includes(typed)) {
    return 'operator';
  }
  
  // Check for indentation (space at start of line)
  const lineStart = targetText.lastIndexOf('\n', position - 1) + 1;
  const posInLine = position - lineStart;
  const lineContent = targetText.slice(lineStart, targetText.indexOf('\n', position) === -1 ? undefined : targetText.indexOf('\n', position));
  const indentEnd = lineContent.search(/\S/);
  if (posInLine < indentEnd && expected === ' ') {
    return 'indentation';
  }
  
  // Check for keyword-related (letter in a keyword context)
  for (const keyword of CPP_KEYWORDS) {
    const keywordStart = targetText.lastIndexOf(keyword, position);
    if (keywordStart !== -1 && position < keywordStart + keyword.length && position >= keywordStart) {
      return 'keyword';
    }
  }
  
  return 'typo';
}

function getLineNumber(position: number, targetText: string): number {
  return targetText.slice(0, position).split('\n').length;
}

export function useTypingSession(targetText: string) {
  const [state, setState] = useState<TypingSessionState>({
    currentIndex: 0,
    typedChars: [],
    isStarted: false,
    isCompleted: false,
    startTime: null,
    elapsedMs: 0,
  });

  const lastKeyTime = useRef<number>(Date.now());
  const pauseInfos = useRef<PauseInfo[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Event-level tracking
  const positionAttempts = useRef<Map<number, PositionAttempt>>(new Map());
  const backspaceCount = useRef<number>(0);
  const backspacesPerLine = useRef<Map<number, number>>(new Map());
  const backspacesPerCategory = useRef<Map<ErrorCategory, number>>(new Map());

  // Reset when target text changes
  useEffect(() => {
    reset();
  }, [targetText]);

  // Timer
  useEffect(() => {
    if (state.isStarted && !state.isCompleted) {
      intervalRef.current = setInterval(() => {
        if (state.startTime) {
          setState(prev => ({ ...prev, elapsedMs: Date.now() - state.startTime! }));
        }
      }, 100);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isStarted, state.isCompleted, state.startTime]);

  const reset = useCallback(() => {
    setState({
      currentIndex: 0,
      typedChars: [],
      isStarted: false,
      isCompleted: false,
      startTime: null,
      elapsedMs: 0,
    });
    lastKeyTime.current = Date.now();
    pauseInfos.current = [];
    positionAttempts.current = new Map();
    backspaceCount.current = 0;
    backspacesPerLine.current = new Map();
    backspacesPerCategory.current = new Map();
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const handleKeyPress = useCallback((key: string) => {
    if (state.isCompleted || !targetText) return;

    const now = Date.now();
    
    // Detect pauses (> 1.5 seconds) and record duration
    if (state.isStarted) {
      const pauseDuration = now - lastKeyTime.current;
      if (pauseDuration > 1500) {
        const lineNum = getLineNumber(state.currentIndex, targetText);
        pauseInfos.current.push({
          position: state.currentIndex,
          durationMs: pauseDuration,
          lineNumber: lineNum,
        });
      }
    }
    lastKeyTime.current = now;

    // Start timer on first keypress
    if (!state.isStarted) {
      setState(prev => ({ ...prev, isStarted: true, startTime: now }));
    }

    if (key === 'Backspace') {
      if (state.currentIndex > 0) {
        backspaceCount.current++;
        
        // Track which line the backspace happened on
        const lineNum = getLineNumber(state.currentIndex - 1, targetText);
        backspacesPerLine.current.set(lineNum, (backspacesPerLine.current.get(lineNum) || 0) + 1);
        
        // Track backspace by error category (what was wrong that caused the backspace)
        const prevTypedChar = state.typedChars[state.typedChars.length - 1];
        if (prevTypedChar && prevTypedChar.errorCategory) {
          backspacesPerCategory.current.set(
            prevTypedChar.errorCategory, 
            (backspacesPerCategory.current.get(prevTypedChar.errorCategory) || 0) + 1
          );
        }
        
        // Mark the position as having a correction attempt
        const posAttempt = positionAttempts.current.get(state.currentIndex - 1);
        if (posAttempt && posAttempt.wasWrongInitially) {
          posAttempt.corrected = true;
          posAttempt.correctedAt = now;
        }
        
        setState(prev => ({
          ...prev,
          currentIndex: prev.currentIndex - 1,
          typedChars: prev.typedChars.slice(0, -1),
        }));
      }
      return;
    }

    // Handle Enter key
    if (key === 'Enter') {
      key = '\n';
    }

    // Handle Tab as spaces
    if (key === 'Tab') {
      key = '    '; // 4 spaces
    }

    // Only process single characters, newlines, or Tab replacement
    if (key.length !== 1 && key !== '    ') return;

    // For Tab (4 spaces), we need to handle each space separately
    if (key === '    ') {
      // Check if the next 4 characters are spaces
      const expectedChars = targetText.slice(state.currentIndex, state.currentIndex + 4);
      if (expectedChars === '    ') {
        const newTypedChars: TypedChar[] = [];
        for (let i = 0; i < 4; i++) {
          const pos = state.currentIndex + i;
          
          // Track first attempt at this position
          if (!positionAttempts.current.has(pos)) {
            positionAttempts.current.set(pos, {
              firstTypedChar: ' ',
              wasWrongInitially: false,
              corrected: false,
              errorCategory: null,
            });
          }
          
          newTypedChars.push({
            expected: ' ',
            actual: ' ',
            correct: true,
            timestamp: now,
            wasWrongInitially: false,
            corrected: false,
            errorCategory: null,
          });
        }
        
        const newIndex = state.currentIndex + 4;
        const isNowCompleted = newIndex >= targetText.length;
        
        setState(prev => ({
          ...prev,
          currentIndex: newIndex,
          typedChars: [...prev.typedChars, ...newTypedChars],
          isCompleted: isNowCompleted,
          elapsedMs: isNowCompleted ? now - (prev.startTime || now) : prev.elapsedMs,
        }));
        return;
      }
    }

    const expectedChar = targetText[state.currentIndex];
    const isCorrect = key === expectedChar;
    const errorCategory = categorizeError(expectedChar, key, state.currentIndex, targetText);
    
    // Track first attempt at this position
    const existingAttempt = positionAttempts.current.get(state.currentIndex);
    if (!existingAttempt) {
      positionAttempts.current.set(state.currentIndex, {
        firstTypedChar: key,
        wasWrongInitially: !isCorrect,
        corrected: false,
        errorCategory: errorCategory,
      });
    } else {
      // This position was backspaced to and retyped
      if (isCorrect && existingAttempt.wasWrongInitially) {
        existingAttempt.corrected = true;
        existingAttempt.correctedAt = now;
      }
    }

    const newTypedChar: TypedChar = {
      expected: expectedChar,
      actual: key,
      correct: isCorrect,
      timestamp: now,
      wasWrongInitially: existingAttempt?.wasWrongInitially || !isCorrect,
      corrected: existingAttempt?.corrected || false,
      errorCategory,
    };

    const newIndex = state.currentIndex + 1;
    const isNowCompleted = newIndex >= targetText.length;

    setState(prev => ({
      ...prev,
      currentIndex: newIndex,
      typedChars: [...prev.typedChars, newTypedChar],
      isCompleted: isNowCompleted,
      elapsedMs: isNowCompleted ? now - (prev.startTime || now) : prev.elapsedMs,
    }));
  }, [state, targetText]);

  const getEventSummary = useCallback((): EventSummary => {
    const categories: Record<ErrorCategory, CategoryStats> = {
      spacing: { raw: 0, recovered: 0, final: 0 },
      brace: { raw: 0, recovered: 0, final: 0 },
      keyword: { raw: 0, recovered: 0, final: 0 },
      operator: { raw: 0, recovered: 0, final: 0 },
      indentation: { raw: 0, recovered: 0, final: 0 },
      typo: { raw: 0, recovered: 0, final: 0 },
    };
    
    const lineStats: Record<number, LineEventStats> = {};
    let rawMistakesTotal = 0;
    let recoveredMistakesTotal = 0;
    let finalMistakesTotal = 0;
    
    // Analyze each position attempt
    positionAttempts.current.forEach((attempt, position) => {
      const lineNum = getLineNumber(position, targetText);
      
      if (!lineStats[lineNum]) {
        lineStats[lineNum] = {
          rawMistakes: 0,
          recoveredMistakes: 0,
          finalMistakes: 0,
          backspaces: backspacesPerLine.current.get(lineNum) || 0,
          pauses: pauseInfos.current.filter(p => p.lineNumber === lineNum).map(p => p.durationMs),
        };
      }
      
      if (attempt.wasWrongInitially) {
        rawMistakesTotal++;
        lineStats[lineNum].rawMistakes++;
        
        if (attempt.errorCategory) {
          categories[attempt.errorCategory].raw++;
        }
        
        // Check if corrected (final char at this position is correct)
        const finalTypedChar = state.typedChars[position];
        const isFinallyCorrect = finalTypedChar?.correct ?? false;
        
        if (isFinallyCorrect) {
          recoveredMistakesTotal++;
          lineStats[lineNum].recoveredMistakes++;
          if (attempt.errorCategory) {
            categories[attempt.errorCategory].recovered++;
          }
        } else {
          finalMistakesTotal++;
          lineStats[lineNum].finalMistakes++;
          if (attempt.errorCategory) {
            categories[attempt.errorCategory].final++;
          }
        }
      }
    });
    
    const recoveryRate = rawMistakesTotal > 0 
      ? Math.round((recoveredMistakesTotal / rawMistakesTotal) * 100) 
      : 100;
    
    // Calculate habit strength per category
    // Habit Strength = 1 - (raw_mistakes / total_opportunities)
    const habitStrengths: Record<ErrorCategory, number> = {} as Record<ErrorCategory, number>;
    const categoryOpportunities: Record<ErrorCategory, number> = {
      spacing: 0,
      brace: 0,
      keyword: 0,
      operator: 0,
      indentation: 0,
      typo: 0,
    };
    
    // Count opportunities (how many times each category appeared in target)
    for (let i = 0; i < targetText.length; i++) {
      const char = targetText[i];
      if (char === ' ') {
        // Check if it's indentation or regular spacing
        const lineStart = targetText.lastIndexOf('\n', i - 1) + 1;
        const posInLine = i - lineStart;
        const lineContent = targetText.slice(lineStart, targetText.indexOf('\n', i) === -1 ? undefined : targetText.indexOf('\n', i));
        const indentEnd = lineContent.search(/\S/);
        if (posInLine < indentEnd) {
          categoryOpportunities.indentation++;
        } else {
          categoryOpportunities.spacing++;
        }
      } else if (BRACES.includes(char)) {
        categoryOpportunities.brace++;
      } else if (OPERATORS.includes(char)) {
        categoryOpportunities.operator++;
      } else {
        // Check if part of keyword
        let isKeyword = false;
        for (const keyword of CPP_KEYWORDS) {
          const keywordStart = targetText.lastIndexOf(keyword, i);
          if (keywordStart !== -1 && i < keywordStart + keyword.length && i >= keywordStart) {
            isKeyword = true;
            break;
          }
        }
        if (isKeyword) {
          categoryOpportunities.keyword++;
        } else {
          categoryOpportunities.typo++;
        }
      }
    }
    
    (Object.keys(categories) as ErrorCategory[]).forEach(cat => {
      const opportunities = categoryOpportunities[cat] || 1;
      habitStrengths[cat] = Math.round((1 - (categories[cat].raw / opportunities)) * 100);
    });
    
    const longestPauseMs = pauseInfos.current.length > 0
      ? Math.max(...pauseInfos.current.map(p => p.durationMs))
      : 0;
    
    return {
      rawMistakesTotal,
      recoveredMistakesTotal,
      finalMistakesTotal,
      recoveryRate,
      totalBackspaces: backspaceCount.current,
      longestPauseMs,
      categories,
      lineStats,
      habitStrengths,
    };
  }, [state.typedChars, targetText]);

  const analyzeMistakes = useCallback((): MistakeAnalysis => {
    const charMistakes: Record<string, number> = {};
    const keywordContext: Record<string, number> = {};
    const lineMistakeCounts: Record<number, number> = {};
    let indentationErrors = 0;
    let bracketErrors = 0;

    const lines = targetText.split('\n');
    let charIndex = 0;

    lines.forEach((line, lineIndex) => {
      let lineErrors = 0;
      
      for (let i = 0; i < line.length; i++) {
        const typedChar = state.typedChars[charIndex];
        if (typedChar && !typedChar.correct) {
          lineErrors++;
          const expected = typedChar.expected;
          charMistakes[expected] = (charMistakes[expected] || 0) + 1;

          // Check for specific error types
          if (expected === ' ' && i < line.search(/\S/)) {
            indentationErrors++;
          }
          if (['{', '}', '(', ')', '[', ']'].includes(expected)) {
            bracketErrors++;
          }
        }
        charIndex++;
      }
      
      // Account for newline character
      charIndex++;

      if (lineErrors > 0) {
        lineMistakeCounts[lineIndex] = lineErrors;
      }
    });

    // Analyze keyword mistakes
    const mistakePositions = new Set<number>();
    state.typedChars.forEach((tc, idx) => {
      if (!tc.correct) mistakePositions.add(idx);
    });

    CPP_KEYWORDS.forEach(keyword => {
      let searchStart = 0;
      while (true) {
        const idx = targetText.indexOf(keyword, searchStart);
        if (idx === -1) break;
        
        // Check if any mistake falls within this keyword
        let hasError = false;
        for (let i = idx; i < idx + keyword.length; i++) {
          if (mistakePositions.has(i)) {
            hasError = true;
            break;
          }
        }
        
        if (hasError) {
          keywordContext[keyword] = (keywordContext[keyword] || 0) + 1;
        }
        
        searchStart = idx + keyword.length;
      }
    });

    const characterMistakes: CharacterMistake[] = Object.entries(charMistakes)
      .map(([char, count]) => ({ char, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const keywordMistakes: KeywordMistake[] = Object.entries(keywordContext)
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const lineMistakes: LineMistake[] = Object.entries(lineMistakeCounts)
      .map(([lineNum, count]) => ({
        lineNumber: parseInt(lineNum) + 1,
        errorCount: count,
        lineContent: lines[parseInt(lineNum)] || '',
      }))
      .sort((a, b) => b.errorCount - a.errorCount);

    return {
      characterMistakes,
      keywordMistakes,
      lineMistakes,
      indentationErrors,
      bracketErrors,
    };
  }, [state.typedChars, targetText]);

  const analyzeBlindMode = useCallback((): BlindModeAnalysis => {
    const targetLines = targetText.split('\n');
    const typedText = state.typedChars.map(tc => tc.actual).join('');
    const typedLines = typedText.split('\n');
    
    const forgottenLines: number[] = [];
    const invertedConditionLines: number[] = [];
    let correctLines = 0;
    
    targetLines.forEach((targetLine, index) => {
      const typedLine = typedLines[index] || '';
      const normalizedTarget = targetLine.trim();
      const normalizedTyped = typedLine.trim();
      
      if (normalizedTyped === normalizedTarget) {
        correctLines++;
      } else if (normalizedTyped.length < normalizedTarget.length * 0.5) {
        forgottenLines.push(index + 1);
      } else {
        // Check for inverted conditions
        const hasInvertedCondition = 
          (normalizedTarget.includes('<=') && normalizedTyped.includes('>=')) ||
          (normalizedTarget.includes('>=') && normalizedTyped.includes('<=')) ||
          (normalizedTarget.includes('<') && normalizedTyped.includes('>') && !normalizedTarget.includes('<=') && !normalizedTyped.includes('>=')) ||
          (normalizedTarget.includes('>') && normalizedTyped.includes('<') && !normalizedTarget.includes('>=') && !normalizedTyped.includes('<=')) ||
          (normalizedTarget.includes('==') && normalizedTyped.includes('!=')) ||
          (normalizedTarget.includes('!=') && normalizedTyped.includes('=='));
        
        if (hasInvertedCondition) {
          invertedConditionLines.push(index + 1);
        }
      }
    });
    
    const lineRecallRate = targetLines.length > 0 
      ? Math.round((correctLines / targetLines.length) * 100) 
      : 100;
    
    const lineMismatchScore = targetLines.length > 0
      ? Math.round(((targetLines.length - correctLines) / targetLines.length) * 100)
      : 0;
    
    return {
      lineRecallRate,
      forgottenLines,
      invertedConditionLines,
      lineMismatchScore,
    };
  }, [state.typedChars, targetText]);

  const getStats = useCallback(() => {
    const correctChars = state.typedChars.filter(t => t.correct).length;
    const incorrectChars = state.typedChars.filter(t => !t.correct).length;
    const totalChars = state.typedChars.length;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    
    const minutes = state.elapsedMs / 60000;
    const rawWpm = minutes > 0 ? Math.round((totalChars / 5) / minutes) : 0;
    const netWpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    const cpm = minutes > 0 ? Math.round(correctChars / minutes) : 0;

    // Calculate longest pause
    const longestPauseMs = pauseInfos.current.length > 0
      ? Math.max(...pauseInfos.current.map(p => p.durationMs))
      : 0;

    return {
      rawWpm,
      netWpm,
      cpm,
      accuracy,
      correctChars,
      incorrectChars,
      totalChars,
      elapsedMs: state.elapsedMs,
      pausePositions: pauseInfos.current.map(p => p.position),
      pauseInfos: pauseInfos.current,
      longestPauseMs,
      totalBackspaces: backspaceCount.current,
    };
  }, [state]);

  const getPauseInfos = useCallback(() => {
    return pauseInfos.current;
  }, []);

  return {
    ...state,
    handleKeyPress,
    reset,
    getStats,
    analyzeMistakes,
    analyzeBlindMode,
    getPauseInfos,
    getEventSummary,
  };
}