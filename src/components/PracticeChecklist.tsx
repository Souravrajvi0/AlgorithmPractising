import React from 'react';
import { CheckCircle2, Brain } from 'lucide-react';

interface PracticeChecklistProps {
  onDismiss?: () => void;
}

const CHECKLIST_ITEMS = [
  { text: 'Space around =, +, <, >', shortcut: 'a + b' },
  { text: 'camelCase for functions', shortcut: 'findPivot()' },
  { text: 'Braces on same line', shortcut: 'if (x) {' },
  { text: '4-space indentation', shortcut: '    code' },
  { text: 'No blank lines unless required', shortcut: null },
  { text: 'Keep semicolons close', shortcut: 'return -1;' },
  { text: 'Align nested blocks cleanly', shortcut: null },
];

export const PracticeChecklist: React.FC<PracticeChecklistProps> = ({ onDismiss }) => {
  return (
    <div className="glass-card p-4 mb-4 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold flex items-center gap-2">
          <Brain className="w-4 h-4 text-primary" />
          🧠 Before You Start
        </h3>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Dismiss
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CHECKLIST_ITEMS.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2 text-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-muted-foreground">{item.text}</span>
              {item.shortcut && (
                <code className="ml-1.5 text-xs bg-muted px-1 py-0.5 rounded font-mono text-primary">
                  {item.shortcut}
                </code>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
