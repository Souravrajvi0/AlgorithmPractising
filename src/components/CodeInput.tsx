import React from 'react';
import { Code2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface CodeInputProps {
  code: string;
  onChange: (code: string) => void;
  onClean: () => void;
  onStartPractice: () => void;
}

export const CodeInput: React.FC<CodeInputProps> = ({
  code,
  onChange,
  onClean,
  onStartPractice,
}) => {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        <Code2 className="w-6 h-6 text-primary" />
        <h2 className="text-xl font-semibold text-foreground">Paste Your C++ Code</h2>
      </div>
      
      <Textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`// Paste your C++ code here...

#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`}
        className="font-mono text-sm min-h-[300px] bg-card/50 border-border/50 focus:border-primary/50 resize-none"
      />
      
      <div className="flex flex-wrap gap-3">
        <Button onClick={onClean} variant="secondary" className="gap-2">
          <Sparkles className="w-4 h-4" />
          Clean Code
        </Button>
        <Button onClick={onStartPractice} className="gap-2">
          <Code2 className="w-4 h-4" />
          Start Typing Practice
        </Button>
      </div>
      
      <p className="text-sm text-muted-foreground">
        Tip: The cleaner removes comments and blank lines while preserving indentation.
      </p>
    </div>
  );
};
