import React, { useMemo } from 'react';
import { format, subDays, startOfDay, eachDayOfInterval } from 'date-fns';
import type { TypingSession } from '@/types';

interface PracticeCalendarProps {
  sessions: TypingSession[];
}

export const PracticeCalendar: React.FC<PracticeCalendarProps> = ({ sessions }) => {
  const calendarData = useMemo(() => {
    const today = startOfDay(new Date());
    const startDate = subDays(today, 83); // 12 weeks
    
    // Create a map of date -> sessions
    const sessionsByDate: Record<string, TypingSession[]> = {};
    sessions.forEach(session => {
      const dateKey = format(new Date(session.completedAt), 'yyyy-MM-dd');
      if (!sessionsByDate[dateKey]) {
        sessionsByDate[dateKey] = [];
      }
      sessionsByDate[dateKey].push(session);
    });
    
    // Generate all days
    const days = eachDayOfInterval({ start: startDate, end: today });
    
    return days.map(date => {
      const dateKey = format(date, 'yyyy-MM-dd');
      const daySessions = sessionsByDate[dateKey] || [];
      
      let avgAccuracy = 0;
      let avgRecoveryRate = 0;
      let sessionCount = daySessions.length;
      
      if (sessionCount > 0) {
        avgAccuracy = daySessions.reduce((s, sess) => s + sess.accuracy, 0) / sessionCount;
        const sessionsWithEvents = daySessions.filter(s => s.eventSummary);
        if (sessionsWithEvents.length > 0) {
          avgRecoveryRate = sessionsWithEvents.reduce((s, sess) => s + (sess.eventSummary?.recoveryRate || 0), 0) / sessionsWithEvents.length;
        }
      }
      
      return {
        date,
        dateKey,
        sessionCount,
        avgAccuracy,
        avgRecoveryRate,
        day: format(date, 'EEEE'),
        dayOfWeek: date.getDay(),
      };
    });
  }, [sessions]);

  // Group by weeks (columns)
  const weeks: typeof calendarData[] = [];
  let currentWeek: typeof calendarData = [];
  
  calendarData.forEach((day, index) => {
    currentWeek.push(day);
    if (day.dayOfWeek === 6 || index === calendarData.length - 1) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  const getColorClass = (sessionCount: number, avgAccuracy: number) => {
    if (sessionCount === 0) return 'bg-muted/30';
    if (avgAccuracy >= 95) return 'bg-green-500/80';
    if (avgAccuracy >= 85) return 'bg-green-500/50';
    if (avgAccuracy >= 75) return 'bg-yellow-500/50';
    return 'bg-destructive/50';
  };

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-4">
      {/* Calendar Grid */}
      <div className="flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-1 pr-2">
          {dayLabels.map((label, i) => (
            <div key={label} className="h-3 w-6 text-xs text-muted-foreground flex items-center">
              {i % 2 === 0 ? label[0] : ''}
            </div>
          ))}
        </div>
        
        {/* Weeks */}
        <div className="flex gap-1 overflow-x-auto pb-2">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {/* Pad first week if needed */}
              {weekIndex === 0 && week[0]?.dayOfWeek > 0 && 
                Array.from({ length: week[0].dayOfWeek }).map((_, i) => (
                  <div key={`pad-${i}`} className="w-3 h-3" />
                ))
              }
              {week.map((day) => (
                <div
                  key={day.dateKey}
                  className={`w-3 h-3 rounded-sm ${getColorClass(day.sessionCount, day.avgAccuracy)} transition-all hover:ring-2 hover:ring-primary cursor-pointer`}
                  title={`${format(day.date, 'MMM d, yyyy')}: ${day.sessionCount} session${day.sessionCount !== 1 ? 's' : ''}, ${Math.round(day.avgAccuracy)}% avg accuracy`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 rounded-sm bg-muted/30" />
          <div className="w-3 h-3 rounded-sm bg-destructive/50" />
          <div className="w-3 h-3 rounded-sm bg-yellow-500/50" />
          <div className="w-3 h-3 rounded-sm bg-green-500/50" />
          <div className="w-3 h-3 rounded-sm bg-green-500/80" />
        </div>
        <span>More (with higher accuracy)</span>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
        <div className="text-center">
          <div className="text-2xl font-mono font-bold text-foreground">
            {calendarData.filter(d => d.sessionCount > 0).length}
          </div>
          <div className="text-xs text-muted-foreground">Days Practiced</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-mono font-bold text-primary">
            {calendarData.reduce((s, d) => s + d.sessionCount, 0)}
          </div>
          <div className="text-xs text-muted-foreground">Total Sessions</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-mono font-bold text-accent">
            {(() => {
              // Calculate current streak
              let streak = 0;
              const today = startOfDay(new Date());
              for (let i = calendarData.length - 1; i >= 0; i--) {
                if (calendarData[i].sessionCount > 0) {
                  streak++;
                } else if (startOfDay(calendarData[i].date).getTime() < today.getTime()) {
                  break;
                }
              }
              return streak;
            })()}
          </div>
          <div className="text-xs text-muted-foreground">Current Streak</div>
        </div>
      </div>
    </div>
  );
};
