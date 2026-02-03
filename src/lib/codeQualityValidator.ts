// C++ Code Quality Validator - Real-time quality checking

export interface QualityViolation {
  type: 'spacing' | 'indentation' | 'capitalization' | 'braces' | 'naming' | 'semicolon' | 'blank-lines';
  message: string;
  lineNumber: number;
  column?: number;
  severity: 'error' | 'warning' | 'info';
}

export interface FormattingScore {
  spacing: number;
  indentation: number;
  bracesStyle: number;
  capitalization: number;
  namingConventions: number;
  overall: number;
}

export interface CodeQualityResult {
  violations: QualityViolation[];
  score: FormattingScore;
}

const CPP_KEYWORDS = [
  'int', 'void', 'char', 'bool', 'float', 'double', 'long', 'short', 'unsigned', 'signed',
  'if', 'else', 'while', 'for', 'do', 'switch', 'case', 'default', 'break', 'continue',
  'return', 'class', 'struct', 'public', 'private', 'protected', 'virtual', 'override',
  'const', 'static', 'inline', 'template', 'typename', 'namespace', 'using', 'typedef',
  'new', 'delete', 'try', 'catch', 'throw', 'nullptr', 'true', 'false', 'auto',
  'vector', 'string', 'map', 'set', 'queue', 'stack', 'pair', 'array', 'list',
  'size_t', 'sizeof', 'include', 'define', 'ifdef', 'ifndef', 'endif', 'pragma',
];

// Check for space around binary operators
function checkOperatorSpacing(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  // Patterns that indicate missing spaces around operators
  const operatorPatterns = [
    { pattern: /[a-zA-Z0-9_]\+[a-zA-Z0-9_]/, operator: '+', exclude: /\+\+|->/ },
    { pattern: /[a-zA-Z0-9_]-[a-zA-Z0-9_]/, operator: '-', exclude: /--|->/  },
    { pattern: /[a-zA-Z0-9_]\*[a-zA-Z0-9_]/, operator: '*', exclude: /\*\*/ },
    { pattern: /[a-zA-Z0-9_]\/[a-zA-Z0-9_]/, operator: '/', exclude: /\/\// },
    { pattern: /[a-zA-Z0-9_]==[a-zA-Z0-9_]/, operator: '==' },
    { pattern: /[a-zA-Z0-9_]!=[a-zA-Z0-9_]/, operator: '!=' },
    { pattern: /[a-zA-Z0-9_]<=[a-zA-Z0-9_]/, operator: '<=' },
    { pattern: /[a-zA-Z0-9_]>=[a-zA-Z0-9_]/, operator: '>=' },
    { pattern: /[a-zA-Z0-9_]&&[a-zA-Z0-9_]/, operator: '&&' },
    { pattern: /[a-zA-Z0-9_]\|\|[a-zA-Z0-9_]/, operator: '||' },
  ];

  // Check for assignment operator spacing (but not ==, +=, etc.)
  if (/[a-zA-Z0-9_]=[^=]/.test(line) && !/[+\-*\/]=/.test(line) && !/==/.test(line)) {
    const match = line.match(/([a-zA-Z0-9_])=([^=])/);
    if (match && match[2] !== ' ') {
      violations.push({
        type: 'spacing',
        message: 'Missing space around = operator',
        lineNumber,
        severity: 'warning',
      });
    }
  }

  operatorPatterns.forEach(({ pattern, operator, exclude }) => {
    if (pattern.test(line) && (!exclude || !exclude.test(line))) {
      violations.push({
        type: 'spacing',
        message: `Missing space around ${operator} operator`,
        lineNumber,
        severity: 'warning',
      });
    }
  });

  return violations;
}

// Check for space after comma
function checkCommaSpacing(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  // Look for comma not followed by space (but not at end of line)
  if (/,[^\s\n]/.test(line)) {
    violations.push({
      type: 'spacing',
      message: 'Missing space after comma',
      lineNumber,
      severity: 'warning',
    });
  }

  return violations;
}

// Check for control structure spacing: if(x) → if (x)
function checkControlSpacing(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  const controlKeywords = ['if', 'for', 'while', 'switch', 'catch'];
  controlKeywords.forEach(keyword => {
    const pattern = new RegExp(`\\b${keyword}\\(`);
    if (pattern.test(line)) {
      violations.push({
        type: 'spacing',
        message: `Missing space after '${keyword}' before parenthesis`,
        lineNumber,
        severity: 'warning',
      });
    }
  });

  return violations;
}

// Check for keyword capitalization
function checkKeywordCapitalization(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  CPP_KEYWORDS.forEach(keyword => {
    // Check for capitalized versions of keywords
    const capitalizedPattern = new RegExp(`\\b${keyword.charAt(0).toUpperCase()}${keyword.slice(1)}\\b`);
    const allCapsPattern = new RegExp(`\\b${keyword.toUpperCase()}\\b`);
    
    if (capitalizedPattern.test(line) || allCapsPattern.test(line)) {
      violations.push({
        type: 'capitalization',
        message: `Keyword '${keyword}' must be lowercase`,
        lineNumber,
        severity: 'error',
      });
    }
  });

  return violations;
}

// Check indentation (4 spaces expected)
function checkIndentation(line: string, lineNumber: number, expectedIndent: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  if (line.trim() === '') return violations;
  
  const leadingSpaces = line.match(/^( *)/)?.[1].length || 0;
  const hasTabs = /^\t/.test(line);
  
  if (hasTabs) {
    violations.push({
      type: 'indentation',
      message: 'Use spaces instead of tabs',
      lineNumber,
      severity: 'warning',
    });
  }
  
  // Check if indentation is a multiple of 4
  if (leadingSpaces % 4 !== 0) {
    violations.push({
      type: 'indentation',
      message: `Indentation should be a multiple of 4 spaces (found ${leadingSpaces})`,
      lineNumber,
      severity: 'warning',
    });
  }

  return violations;
}

// Check brace style (K&R - opening brace on same line)
function checkBraceStyle(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  // Check for opening brace on its own line (except for initializer lists)
  if (/^\s*\{\s*$/.test(line)) {
    violations.push({
      type: 'braces',
      message: 'Opening brace should be on the same line as the control statement (K&R style)',
      lineNumber,
      severity: 'info',
    });
  }

  return violations;
}

// Check for trailing spaces
function checkTrailingSpaces(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  if (/\s+$/.test(line)) {
    violations.push({
      type: 'spacing',
      message: 'Trailing spaces detected',
      lineNumber,
      severity: 'info',
    });
  }

  return violations;
}

// Check for semicolon spacing
function checkSemicolonSpacing(line: string, lineNumber: number): QualityViolation[] {
  const violations: QualityViolation[] = [];
  
  // Check for space before semicolon (except in for loops)
  if (/\s;(?!.*for\s*\()/.test(line) && !/for\s*\(/.test(line)) {
    violations.push({
      type: 'semicolon',
      message: 'No space before semicolon',
      lineNumber,
      severity: 'info',
    });
  }

  return violations;
}

// Main validation function
export function validateCodeQuality(code: string): CodeQualityResult {
  const lines = code.split('\n');
  const violations: QualityViolation[] = [];
  let braceDepth = 0;
  
  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const expectedIndent = braceDepth * 4;
    
    // Run all checks
    violations.push(...checkOperatorSpacing(line, lineNumber));
    violations.push(...checkCommaSpacing(line, lineNumber));
    violations.push(...checkControlSpacing(line, lineNumber));
    violations.push(...checkKeywordCapitalization(line, lineNumber));
    violations.push(...checkIndentation(line, lineNumber, expectedIndent));
    violations.push(...checkBraceStyle(line, lineNumber));
    violations.push(...checkTrailingSpaces(line, lineNumber));
    violations.push(...checkSemicolonSpacing(line, lineNumber));
    
    // Track brace depth for indentation
    const openBraces = (line.match(/\{/g) || []).length;
    const closeBraces = (line.match(/\}/g) || []).length;
    braceDepth += openBraces - closeBraces;
  });

  // Calculate scores
  const score = calculateFormattingScore(violations, lines.length);
  
  return { violations, score };
}

// Real-time validation for current typed text
export function validateRealTime(typedText: string, targetText: string): QualityViolation[] {
  const typedLines = typedText.split('\n');
  const targetLines = targetText.split('\n');
  const violations: QualityViolation[] = [];
  
  typedLines.forEach((typedLine, index) => {
    const lineNumber = index + 1;
    const targetLine = targetLines[index] || '';
    
    // Compare spacing
    if (typedLine.length >= targetLine.length * 0.8) {
      violations.push(...checkOperatorSpacing(typedLine, lineNumber));
      violations.push(...checkCommaSpacing(typedLine, lineNumber));
      violations.push(...checkControlSpacing(typedLine, lineNumber));
      violations.push(...checkKeywordCapitalization(typedLine, lineNumber));
    }
    
    // Check indentation mismatch
    const typedIndent = typedLine.match(/^( *)/)?.[1].length || 0;
    const targetIndent = targetLine.match(/^( *)/)?.[1].length || 0;
    
    if (typedLine.trim() && typedIndent !== targetIndent) {
      violations.push({
        type: 'indentation',
        message: `Line ${lineNumber}: expected ${targetIndent} spaces, found ${typedIndent}`,
        lineNumber,
        severity: 'warning',
      });
    }
  });
  
  return violations;
}

function calculateFormattingScore(violations: QualityViolation[], lineCount: number): FormattingScore {
  const maxIssuesPerType = lineCount * 0.5; // Allow some issues before hitting 0%
  
  const spacingIssues = violations.filter(v => v.type === 'spacing').length;
  const indentationIssues = violations.filter(v => v.type === 'indentation').length;
  const bracesIssues = violations.filter(v => v.type === 'braces').length;
  const capitalizationIssues = violations.filter(v => v.type === 'capitalization').length;
  const namingIssues = violations.filter(v => v.type === 'naming').length;
  
  const spacing = Math.max(0, Math.round(100 - (spacingIssues / maxIssuesPerType) * 100));
  const indentation = Math.max(0, Math.round(100 - (indentationIssues / maxIssuesPerType) * 100));
  const bracesStyle = Math.max(0, Math.round(100 - (bracesIssues / maxIssuesPerType) * 100));
  const capitalization = Math.max(0, Math.round(100 - (capitalizationIssues / maxIssuesPerType) * 100));
  const namingConventions = Math.max(0, Math.round(100 - (namingIssues / maxIssuesPerType) * 100));
  
  const overall = Math.round((spacing + indentation + bracesStyle + capitalization + namingConventions) / 5);
  
  return {
    spacing,
    indentation,
    bracesStyle,
    capitalization,
    namingConventions,
    overall,
  };
}

// Generate improvement suggestions based on violations
export function generateSuggestions(violations: QualityViolation[]): string[] {
  const suggestions: string[] = [];
  const violationCounts: Record<string, number> = {};
  
  violations.forEach(v => {
    violationCounts[v.type] = (violationCounts[v.type] || 0) + 1;
  });
  
  if (violationCounts['spacing'] > 2) {
    suggestions.push('You often forget spaces after commas and around operators.');
  }
  
  if (violationCounts['indentation'] > 1) {
    suggestions.push('Your indentation slipped on some lines. Use consistent 4-space indentation.');
  }
  
  if (violationCounts['capitalization'] > 0) {
    suggestions.push('Remember: C++ keywords must always be lowercase (return, not Return).');
  }
  
  if (violationCounts['braces'] > 0) {
    suggestions.push('Use K&R brace style: opening brace on the same line as the statement.');
  }
  
  if (violationCounts['semicolon'] > 0) {
    suggestions.push('Keep semicolons close to the statement (no space before semicolon).');
  }
  
  return suggestions;
}

// Static guidelines for the checklist panel
export const CODE_QUALITY_GUIDELINES = [
  {
    category: 'Keywords',
    rules: [
      { rule: 'C++ keywords must be lowercase', example: 'int, while, return, for', wrong: 'Return, While' },
    ],
  },
  {
    category: 'Naming',
    rules: [
      { rule: 'Class names → PascalCase', example: 'BinaryTree, GraphNode', wrong: 'binarytree' },
      { rule: 'Function names → camelCase', example: 'binarySearch(), findPivot()', wrong: 'BinarySearch' },
    ],
  },
  {
    category: 'Spacing',
    rules: [
      { rule: 'Space after commas', example: 'arr[i], arr[j]', wrong: 'arr[i],arr[j]' },
      { rule: 'Space around operators', example: 'low + high, i < n', wrong: 'low+high' },
      { rule: 'Space after if, for, while', example: 'if (x)', wrong: 'if(x)' },
    ],
  },
  {
    category: 'Braces',
    rules: [
      { rule: 'K&R brace style', example: 'if (x) {\\n    body\\n}', wrong: 'if (x)\\n{' },
    ],
  },
  {
    category: 'Indentation',
    rules: [
      { rule: '4-space indentation', example: '    int x = 1;', wrong: '  int x = 1;' },
      { rule: 'No tabs, use spaces', example: 'spaces only', wrong: 'tabs' },
    ],
  },
  {
    category: 'Semicolons',
    rules: [
      { rule: 'No trailing spaces', example: 'return -1;', wrong: 'return -1 ;' },
    ],
  },
];
