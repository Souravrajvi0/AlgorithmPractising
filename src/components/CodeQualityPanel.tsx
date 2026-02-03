import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle, Info, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CODE_QUALITY_GUIDELINES, type QualityViolation } from '@/lib/codeQualityValidator';
import { cn } from '@/lib/utils';

interface CodeQualityPanelProps {
  violations: QualityViolation[];
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const CodeQualityPanel: React.FC<CodeQualityPanelProps> = ({
  violations,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const [showGuidelines, setShowGuidelines] = useState(true);

  const getSeverityIcon = (severity: QualityViolation['severity']) => {
    switch (severity) {
      case 'error':
        return <XCircle className="w-3 h-3 text-destructive" />;
      case 'warning':
        return <AlertCircle className="w-3 h-3 text-yellow-500" />;
      case 'info':
        return <Info className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const groupedViolations = violations.reduce((acc, v) => {
    acc[v.type] = acc[v.type] || [];
    acc[v.type].push(v);
    return acc;
  }, {} as Record<string, QualityViolation[]>);

  if (isCollapsed) {
    return (
      <div className="glass-card p-2 cursor-pointer" onClick={onToggleCollapse}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Quality</span>
          <div className="flex items-center gap-1">
            {violations.length > 0 && (
              <span className="text-xs text-destructive font-mono">{violations.length}</span>
            )}
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card h-full flex flex-col max-h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border">
        <h3 className="font-semibold text-sm">📌 Code Quality</h3>
        {onToggleCollapse && (
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onToggleCollapse}>
            <ChevronUp className="w-4 h-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Static Guidelines */}
          <div>
            <button
              onClick={() => setShowGuidelines(!showGuidelines)}
              className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground w-full"
            >
              {showGuidelines ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
              Style Guidelines
            </button>
            
            {showGuidelines && (
              <div className="mt-2 space-y-3">
                {CODE_QUALITY_GUIDELINES.map((section, idx) => (
                  <div key={idx}>
                    <h4 className="text-xs font-semibold text-primary mb-1">{section.category}</h4>
                    <ul className="space-y-1">
                      {section.rules.map((rule, ruleIdx) => (
                        <li key={ruleIdx} className="text-xs">
                          <div className="text-muted-foreground">{rule.rule}</div>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-green-500 font-mono text-[10px]">✓ {rule.example}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dynamic Violations */}
          <div className="border-t border-border pt-3">
            <h4 className="text-xs font-medium mb-2 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Live Issues {violations.length > 0 && (
                <span className="text-destructive">({violations.length})</span>
              )}
            </h4>
            
            {violations.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-green-500">
                <CheckCircle2 className="w-3 h-3" />
                No issues detected
              </div>
            ) : (
              <div className="space-y-2">
                {Object.entries(groupedViolations).map(([type, typeViolations]) => (
                  <div key={type} className="text-xs">
                    <div className="font-medium text-muted-foreground capitalize mb-1">{type}</div>
                    <ul className="space-y-1 pl-2">
                      {typeViolations.slice(0, 3).map((v, idx) => (
                        <li 
                          key={idx} 
                          className={cn(
                            "flex items-start gap-1.5",
                            v.severity === 'error' && "text-destructive",
                            v.severity === 'warning' && "text-yellow-500",
                            v.severity === 'info' && "text-muted-foreground"
                          )}
                        >
                          {getSeverityIcon(v.severity)}
                          <span className="leading-tight">{v.message}</span>
                        </li>
                      ))}
                      {typeViolations.length > 3 && (
                        <li className="text-muted-foreground text-[10px]">
                          +{typeViolations.length - 3} more
                        </li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};
